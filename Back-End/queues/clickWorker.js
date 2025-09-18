// queues/clickWorker.js
import { Worker } from 'bullmq';
import redisQueue from '../config/redisQueue.js';
import ClickEvent from '../models/ClickEvent.model.js';
import mongoose from 'mongoose';
import { incrementClicks } from '../dao/link.dao.js';
import dbConnect from '../config/dbConfig.js';

dbConnect();

const worker = new Worker('click-events', async job => {
  const { linkId, ipAddress, userAgent, referrer, timestamp } = job.data;
  console.log("Job" , job.data)
  
  try {
    // Save click event to database using your schema
    const clickEvent = await ClickEvent.create({
      linkId,
      ipAddress,
      userAgent,
      referrer,
      timestamp: new Date(timestamp)
    });
    
    
    await incrementClicks(linkId);
    return clickEvent;
  } catch (error) {
    console.error('Error processing click event:', error);
    throw error;
  }
}, {
  connection: redisQueue,
  concurrency: 10 // Process 10 jobs concurrently
});

worker.on('completed', job => {
  console.log(`Click event processed for job ${job.id}`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed with error:`, err);
});

export default worker;