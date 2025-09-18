
import { getUserLinks } from "../dao/link.dao.js";
import { createShortUrl, getLinkStatsService, processRedirection, redirectToUrl } from "../services/link.service.js";
import { AuthorizationError, ValidationError } from "../utils/AppError.js";
import catchAsync from "../utils/catchWrapper.js";


export const createShortUrlController = catchAsync(async (req , res) => {
    const data = req.body;
    let { originalUrl, customAlias } = data;
    const userId = req.user ? req.user.userId : null;
    console.log("userID",userId)
    
    if (!originalUrl) {
        throw new ValidationError('Original URL is required');
    }

    try{
        new URL(originalUrl)
    }catch(err){
        throw new ValidationError('Invalid URL format');
    }

    customAlias = userId ? customAlias : null; // Only allow custom alias for authenticated users
    const result = await createShortUrl(originalUrl, customAlias,userId);

    return res.status(201).json({
        success: true,
        data: result,
        message: customAlias 
            ? 'Custom short URL created successfully' 
            : 'Short URL created successfully'
    })
})

export const redirectToUrlController = catchAsync(async (req , res) => {
    const { shortUrl } = req.params;
    const {originalUrl} = await processRedirection(shortUrl, req);
    console.log(originalUrl)
    res.redirect(originalUrl);
})



export const getLinkStatsController = catchAsync(async (req, res) => {
    const { linkId } = req.params;
    const userId = req.user ? req.user.userId : null;
    console.log("userID in stats",userId , " " , linkId)
    if (!userId) {
        throw new AuthorizationError('Authentication required to access link statistics');
    }
    const stats = await getLinkStatsService(linkId, userId);
    console.log("userID in stats",userId)
    res.status(200).json({
        success: true,
        data: stats
    });
});

export const getAllUserLinks = catchAsync(async (req, res) => {
    const userId = req.user ? req.user.userId : null;
    console.log("userID",userId)
    if (!userId) {
        throw new AuthorizationError('Authentication required to access user links');
    }

    const links = await getUserLinks(userId);
    res.status(200).json({
        success: true,
        data: links
    });
} )
