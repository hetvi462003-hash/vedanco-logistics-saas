// SMS Service using mock for now, ready for Twilio/Fast2SMS/MSG91 integration
const sendSms = async (mobileNumber, message) => {
    try {
        // Here you would integrate with your SMS provider
        // Example for Twilio:
        // const client = require('twilio')(accountSid, authToken);
        // await client.messages.create({
        //     body: message,
        //     from: '+12345678901',
        //     to: `+91${mobileNumber}`
        // });

        console.log(`[SMS mock] Sending to ${mobileNumber}: ${message}`);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return true;
    } catch (error) {
        console.error('Error sending SMS:', error);
        throw error;
    }
};

module.exports = {
    sendSms
};
