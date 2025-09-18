import { tryCatch } from "bullmq";
import redisCache from "../config/redisCache.js";
import { checkCustomAliasExists, findUrlById, findUrlByShortUrl, getLinkStats, saveShortUrlToDatabase } from "../dao/link.dao.js";
import { ConflictError, DatabaseError, InternalServerError, NotFoundError, ValidationError } from "../utils/AppError.js";
import enqueueClickEvent from "../utils/enqueClickEvent.js";
import { generateNanoid } from "../utils/generateNanoid.js";
import isValidCustomAlias from "../utils/isValidCustomAlias.js";

export const createShortUrl = async (originalUrl, customAlias , userId) => {
    try {
        // Determine the short URL - use custom alias if provided, otherwise generate
        const shortUrl = customAlias || generateNanoid();
        
        if (!shortUrl) {
            throw new InternalServerError("Failed to generate short URL identifier");
        }
        
        // Validate custom alias if provided
        console.log(shortUrl)
        if (customAlias) {
            
            // Check if custom alias meets requirements (length, characters, etc.)
            if (!isValidCustomAlias(customAlias)) {
                throw new ValidationError('Custom alias must be 3-20 alphanumeric characters');
            }
            // Check if custom alias already exists
            const existingUrl = await checkCustomAliasExists(customAlias);
            if (existingUrl) {
                throw new ConflictError('This custom alias is already taken');
            }
        }
        
        // Save to database
        const savedUrl = await saveShortUrlToDatabase(originalUrl,shortUrl,userId);
        return {
            originalUrl: savedUrl.originalUrl,
            shortUrl: `${process.env.BASE_URL}/${savedUrl.shortUrl}`,
        };
    } catch (error) {
        // Handle specific error types
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            throw new ValidationError(messages.join(', '));
        } else if (error.code === 11000) {
            // This handles database-level duplicate key errors
            throw new ConflictError('This short URL already exists');
        } else if (error instanceof AppError) {
            // Re-throw our custom errors as-is
            throw error;
        } else {
            // Wrap other errors in a DatabaseError
            throw new DatabaseError('Failed to create short URL: ' + error.message);
        }
    }
};

export const redirectToUrl = async (shortUrl) => {
    const urlEntry = await findUrlByShortUrlAndUpdate(shortUrl);
    if (!urlEntry) {
        throw new NotFoundError('Short URL not found');
    }

    return urlEntry.originalUrl;
}

export const processRedirection = async (shortUrl , req) => {
    try {
        const cacheKey = `link:${shortUrl}`;

        const cachedLink = await redisCache.get(cacheKey);
        if (cachedLink) {
            const link = JSON.parse(cachedLink);
            console.log("Cache Boyz" , link);
            await enqueueClickEvent(link._id, req);
            // link.clicks += 1; // Increment clicks for response
            await redisCache.set(cacheKey, JSON.stringify(link), 'EX', 60 * 5); // Refresh TTL
            return {
                fromCache: true,
                originalUrl: link.originalUrl
            };
        }


        const urlEntry = await findUrlByShortUrl(shortUrl);
        if (!urlEntry) {
            throw new NotFoundError('Short URL not found');
        }

        await enqueueClickEvent(urlEntry._id, req);

        await redisCache.setex(cacheKey, 60 * 5, JSON.stringify(urlEntry));

        return{
            fromCache: false,
            originalUrl: urlEntry.originalUrl
        };
    } catch (error) {
        console.error('Error processing redirection:', error);
        throw new InternalServerError('Failed to process redirection');
    }

}

export const getLinkStatsService = async (linkId, userId) => {
  try {
    // First, get the link by short code to obtain the linkId
    const link = await findUrlById(linkId);
    
    
    if (!link) {
      throw new NotFoundError('Short URL not found');
    }

    if (link.user.toString() !== userId) {
        console.log("Eroor ")
      throw new AuthorizationError('You do not have permission to view statistics for this link');
    }
    // console.log("link in service", link)
    // Use the stats DAO to get statistics for this link
    const stats = await getLinkStats(link._id);
    
    // Add the short code and original URL to the response for context
    return {
      shortCode : link.shortUrl,
      originalUrl: link.originalUrl,
      createdAt: link.createdAt,
      ...stats
    };
  } catch (error) {
    // Re-throw custom errors, wrap others in a service-level error
    if (error instanceof AppError) {
      throw error;
    }
    throw new DatabaseError('Failed to retrieve link statistics: ' + error.message);
  }
};
