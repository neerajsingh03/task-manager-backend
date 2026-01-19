import { getRedisClient } from '../config/redis.js';

// Default cache expiry: 5 minutes
const DEFAULT_EXPIRY = 300;

// Set Cache
export const setCache = async (key, data, expiry = DEFAULT_EXPIRY) => {
  try {
    const client = getRedisClient();
    if (!client) return false;

    await client.setEx(key, expiry, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Cache Set Error:', error.message);
    return false;
  }
};

// Get Cache
export const getCache = async (key) => {
  try {
    const client = getRedisClient();
    if (!client) return null;

    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Cache Get Error:', error.message);
    return null;
  }
};

// Delete Cache
export const deleteCache = async (key) => {
  try {
    const client = getRedisClient();
    if (!client) return false;

    await client.del(key);
    return true;
  } catch (error) {
    console.error('Cache Delete Error:', error.message);
    return false;
  }
};

//  Delete Multiple Keys by Pattern
export const deleteCacheByPattern = async (pattern) => {
  try {
    const client = getRedisClient();
    if (!client) return false;

    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
    return true;
  } catch (error) {
    console.error('Cache Pattern Delete Error:', error.message);
    return false;
  }
};

//  Clear All Cache
export const clearAllCache = async () => {
  try {
    const client = getRedisClient();
    if (!client) return false;

    await client.flushAll();
    return true;
  } catch (error) {
    console.error('Cache Clear Error:', error.message);
    return false;
  }
};