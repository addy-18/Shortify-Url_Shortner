import Link from "../models/Link.model.js";
import ClickEvent from '../models/ClickEvent.model.js';
import { DatabaseError } from '../utils/AppError.js';
import mongoose from "mongoose";

export const saveShortUrlToDatabase = async (originalUrl, shortUrl , userId = null) => {
    const newLink = new Link({ originalUrl, shortUrl });
    if(userId){
        console.log("mongo id")
        newLink.user = new mongoose.Types.ObjectId(userId);
    }
    const savedLink = await newLink.save();
    return savedLink;
}

export const checkCustomAliasExists = async (customAlias) => {
    return await Link.findOne({shortUrl: customAlias});
}

export const findUrlByShortUrl = async (shortCode) => {
    return await Link.findOne({shortUrl : shortCode});
}

export const findUrlById = async (id) => {
    return await Link.findById(id);
}

export const incrementClicks = async (linkId) => {
    return await Link.findByIdAndUpdate(linkId, {$inc: {clicks: 1}}, {new: true});
}



export const getLinkStats = async (linkId) => {
  try {
    // Get total clicks
    console.log("Reached Here 1")
    const totalClicks = await Link.findById(linkId).select('clicks');
    
    // Get referrer statistics
    const referrerStats = await ClickEvent.aggregate([
      { $match: { linkId } },
      { $group: { _id: '$referrer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    console.log("Reached Here 2" , referrerStats)
    // Get daily clicks (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailyClicks = await ClickEvent.aggregate([
      { 
        $match: { 
          linkId,
          timestamp: { $gte: sevenDaysAgo }
        } 
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$timestamp" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    console.log("Reached Here 3")
    return {
      totalClicks,
      referrers: referrerStats,
      dailyClicks
    };
  } catch (error) {
    throw new DatabaseError('Failed to get statistics: ' + error.message);
  }
};

export const getUserLinks = async (userId) => {
    return await Link.find({ user: userId }).sort({ createdAt: -1 });
}