import clickQueue from "../queues/clickQueue.js";

const enqueueClickEvent = async (linkId, req) => {
  await clickQueue.add('click-event', {
    linkId,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent') || '',
    referrer: req.get('Referer') || '',
    timestamp: Date.now()
  });
};

export default enqueueClickEvent;