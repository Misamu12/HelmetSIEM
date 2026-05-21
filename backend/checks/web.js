const axios = require('axios');

async function checkWeb(url, timeout = 5000) {
    try {
        const startTime = Date.now();
        const response = await axios.get(url, { 
            timeout: timeout,
            validateStatus: null
        });
        const responseTime = Date.now() - startTime;
        
        return {
            success: response.status === 200,
            statusCode: response.status,
            responseTime: responseTime
        };
    } catch (error) {
        return {
            success: false,
            statusCode: error.code || 500,
            responseTime: null,
            error: error.message
        };
    }
}

module.exports = { checkWeb };