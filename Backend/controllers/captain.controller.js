const captainModel = require('../models/captain.model');
const blacklistTokenModel = require('../models/blacklistToken.model');

module.exports.registerCaptain = async (req, res) => {
    try {

        const { fullname, email, password, vehicle } = req.body;

        if (!fullname || !fullname.firstname || !fullname.lastname) {
            return res.status(400).json({ message: "Full name required" });
        }

        let hashed = await captainModel.hashPassword(password);

        let captain = await captainModel.create({
            fullname,
            email,
            password: hashed,
            vehicle,
            location: {
                type: "Point",
                coordinates: [0, 0]
            }
        });

        const token = captain.generateAuthToken();

        res.status(201).json({
            captain,
            token
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
};

module.exports.loginCaptain = async (req, res) => {
    try {

        const { email, password } = req.body;

        const captain = await captainModel.findOne({ email }).select("+password");

        if (!captain) {
            return res.status(401).json({ message: "Captain not found" });
        }

        const isMatch = await captain.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = captain.generateAuthToken();

        res.status(200).json({
            captain,
            token
        });

    } catch (e) {
        console.log(e);
        res.status(500).json({ error: e.message });
    }
};

module.exports.getCaptainProfile = async (req, res) => {
    res.status(200).json(req.captain);
};

module.exports.logoutCaptain = async (req, res) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        
        if (token) {
            await blacklistTokenModel.create({ token });
        }
        
        res.clearCookie('token');
        res.status(200).json({ message: 'Logout successfully' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: err.message });
    }
};
