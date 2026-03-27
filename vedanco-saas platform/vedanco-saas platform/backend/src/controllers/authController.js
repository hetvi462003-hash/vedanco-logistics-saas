const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Otp = require('../models/Otp');
const { sendSms } = require('../services/smsService');

const hashOtp = (otp) => {
    return crypto.createHash('sha256').update(otp).digest('hex');
};

const sendOtp = async (req, res) => {
    try {
        const { mobileNumber } = req.body;

        if (!mobileNumber) {
            return res.status(400).json({ message: 'Mobile number is required' });
        }

        const indiaMobileRegex = /^[6-9][0-9]{9}$/;
        if (!indiaMobileRegex.test(mobileNumber)) {
            return res.status(400).json({ message: 'Enter a valid mobile number.' });
        }

        // Limit OTP requests: Max 3 per minute
        const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
        const recentRequests = await Otp.countDocuments({
            mobileNumber,
            expiresAt: { $gt: oneMinuteAgo }
        });

        if (recentRequests >= 3) {
            return res.status(429).json({ message: 'Too many requests. Please try again later.' });
        }

        // Generate 6 digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOtp = hashOtp(otpCode);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        // Save OTP in DB
        const otpEntry = new Otp({
            mobileNumber,
            otpCode: hashedOtp,
            expiresAt
        });
        await otpEntry.save();

        // Send OTP using SMS provider
        const smsMessage = `Your verification code is ${otpCode}. Valid for 5 minutes.`;
        await sendSms(mobileNumber, smsMessage);

        res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error) {
        console.error('Error in sendOtp:', error);
        res.status(500).json({ message: 'Failed to send OTP' });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { mobileNumber, otp } = req.body;

        if (!mobileNumber || !otp) {
            return res.status(400).json({ message: 'Mobile number and OTP are required' });
        }

        const hashedOtp = hashOtp(otp);

        // Check expiration first loosely
        const otpRecord = await Otp.findOne({
            mobileNumber,
            otpCode: hashedOtp
        });

        if (otpRecord && otpRecord.expiresAt < new Date()) {
             return res.status(400).json({ message: 'OTP expired. Request new OTP.' });
        }

        // Find valid OTP
        const validOtp = await Otp.findOne({
            mobileNumber,
            otpCode: hashedOtp,
            expiresAt: { $gt: new Date() }
        });

        if (!validOtp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // Check if user exists, else create
        let user = await User.findOne({ mobileNumber });
        if (!user) {
            user = new User({ mobileNumber, verified: true });
            await user.save();
        } else if (!user.verified) {
            user.verified = true;
            await user.save();
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user._id, mobileNumber: user.mobileNumber },
            process.env.JWT_SECRET || 'vedanco_super_secret_key',
            { expiresIn: '7d' }
        );

        // Delete used OTP
        await Otp.deleteOne({ _id: validOtp._id });

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                mobileNumber: user.mobileNumber,
                verified: user.verified
            }
        });
    } catch (error) {
        console.error('Error in verifyOtp:', error);
        res.status(500).json({ message: 'Failed to verify OTP' });
    }
};

module.exports = {
    sendOtp,
    verifyOtp
};
