const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const LOCAL_DATA_DIR = path.join(__dirname, '..', '.local-data');
const LOCAL_FARMS_FILE = path.join(LOCAL_DATA_DIR, 'farms.json');
const LOCAL_ALERTS_FILE = path.join(LOCAL_DATA_DIR, 'alerts.json');

function ensureLocalFile(filePath, defaultObj) {
  if (!fs.existsSync(LOCAL_DATA_DIR)) {
    fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultObj, null, 2), 'utf8');
  }
}

function readLocalStore(filePath, defaultObj) {
  try {
    ensureLocalFile(filePath, defaultObj);
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return defaultObj;
  }
}

function writeLocalStore(filePath, data) {
  ensureLocalFile(filePath, data);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function getDynamoDocClient() {
  const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
  const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');
  const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'ap-south-1' });
  return DynamoDBDocumentClient.from(client);
}

function isDynamoEnabled() {
  return process.env.ENABLE_DYNAMODB === 'true';
}

async function listFarms(userId) {
  if (isDynamoEnabled()) {
    const { QueryCommand } = require('@aws-sdk/lib-dynamodb');
    const doc = getDynamoDocClient();
    const res = await doc.send(new QueryCommand({
      TableName: process.env.FARMS_TABLE_NAME || 'KisanShieldFarms-dev',
      KeyConditionExpression: 'userId = :u',
      ExpressionAttributeValues: { ':u': userId },
    }));
    return { storage: 'dynamodb', items: res.Items || [] };
  }

  const store = readLocalStore(LOCAL_FARMS_FILE, {});
  return { storage: 'local-file', items: store[userId] || [] };
}

async function createFarm(userId, farmInput) {
  const now = new Date().toISOString();
  const item = {
    userId,
    farmId: `farm_${crypto.randomUUID()}`,
    ...farmInput,
    createdAt: now,
    updatedAt: now,
  };

  if (isDynamoEnabled()) {
    const { PutCommand } = require('@aws-sdk/lib-dynamodb');
    const doc = getDynamoDocClient();
    await doc.send(new PutCommand({
      TableName: process.env.FARMS_TABLE_NAME || 'KisanShieldFarms-dev',
      Item: item,
    }));
    return { storage: 'dynamodb', item };
  }

  const store = readLocalStore(LOCAL_FARMS_FILE, {});
  const list = store[userId] || [];
  list.push(item);
  store[userId] = list;
  writeLocalStore(LOCAL_FARMS_FILE, store);
  return { storage: 'local-file', item };
}

async function updateFarm(userId, farmId, farmInput) {
  const now = new Date().toISOString();

  if (isDynamoEnabled()) {
    const { UpdateCommand } = require('@aws-sdk/lib-dynamodb');
    const doc = getDynamoDocClient();
    const res = await doc.send(new UpdateCommand({
      TableName: process.env.FARMS_TABLE_NAME || 'KisanShieldFarms-dev',
      Key: { userId, farmId },
      ConditionExpression: 'attribute_exists(farmId)',
      UpdateExpression: 'SET #n=:n, locationName=:l, latitude=:lat, longitude=:lon, cropId=:c, growthStage=:g, sowingDate=:s, sizeValue=:sv, sizeUnit=:su, updatedAt=:u',
      ExpressionAttributeNames: { '#n': 'name' },
      ExpressionAttributeValues: {
        ':n': farmInput.name,
        ':l': farmInput.locationName,
        ':lat': farmInput.latitude,
        ':lon': farmInput.longitude,
        ':c': farmInput.cropId,
        ':g': farmInput.growthStage,
        ':s': farmInput.sowingDate,
        ':sv': farmInput.sizeValue,
        ':su': farmInput.sizeUnit,
        ':u': now,
      },
      ReturnValues: 'ALL_NEW',
    }));
    return { storage: 'dynamodb', item: res.Attributes };
  }

  const store = readLocalStore(LOCAL_FARMS_FILE, {});
  const list = store[userId] || [];
  const idx = list.findIndex((f) => f.farmId === farmId);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...farmInput, updatedAt: now };
  store[userId] = list;
  writeLocalStore(LOCAL_FARMS_FILE, store);
  return { storage: 'local-file', item: list[idx] };
}

async function deleteFarm(userId, farmId) {
  if (isDynamoEnabled()) {
    const { DeleteCommand } = require('@aws-sdk/lib-dynamodb');
    const doc = getDynamoDocClient();
    await doc.send(new DeleteCommand({
      TableName: process.env.FARMS_TABLE_NAME || 'KisanShieldFarms-dev',
      Key: { userId, farmId },
      ConditionExpression: 'attribute_exists(farmId)',
    }));
    return { storage: 'dynamodb', deleted: true };
  }

  const store = readLocalStore(LOCAL_FARMS_FILE, {});
  const list = store[userId] || [];
  const next = list.filter((f) => f.farmId !== farmId);
  if (next.length === list.length) return null;
  store[userId] = next;
  writeLocalStore(LOCAL_FARMS_FILE, store);
  return { storage: 'local-file', deleted: true };
}

async function getAlertState(userId) {
  const defaultState = {
    preferences: {
      frost: true,
      heavyRainfall: true,
      heatStress: true,
      strongWinds: true,
      waterStress: true,
      snsConsent: false,
      snsEndpoint: '',
      snsStatus: 'disabled',
    },
    history: [],
  };

  if (isDynamoEnabled()) {
    const { GetCommand } = require('@aws-sdk/lib-dynamodb');
    const doc = getDynamoDocClient();
    const res = await doc.send(new GetCommand({
      TableName: process.env.ALERTS_TABLE_NAME || 'KisanShieldAlerts-dev',
      Key: { userId, alertId: 'STATE' },
    }));
    return { storage: 'dynamodb', state: res.Item?.state || defaultState };
  }

  const store = readLocalStore(LOCAL_ALERTS_FILE, {});
  return { storage: 'local-file', state: store[userId] || defaultState };
}

async function saveAlertState(userId, state) {
  if (isDynamoEnabled()) {
    const { PutCommand } = require('@aws-sdk/lib-dynamodb');
    const doc = getDynamoDocClient();
    await doc.send(new PutCommand({
      TableName: process.env.ALERTS_TABLE_NAME || 'KisanShieldAlerts-dev',
      Item: {
        userId,
        alertId: 'STATE',
        state,
        updatedAt: new Date().toISOString(),
      },
    }));
    return { storage: 'dynamodb', state };
  }

  const store = readLocalStore(LOCAL_ALERTS_FILE, {});
  store[userId] = state;
  writeLocalStore(LOCAL_ALERTS_FILE, store);
  return { storage: 'local-file', state };
}

module.exports = {
  isDynamoEnabled,
  listFarms,
  createFarm,
  updateFarm,
  deleteFarm,
  getAlertState,
  saveAlertState,
};
