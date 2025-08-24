import Session from "../models/Session.js";
import User from "../models/User.js";
import express from "express";
const router = express.Router()

//Get all sessions from all users
router.get('/sessions', async (req, res) => {
    try {
       const sessions = await Session.find({});
       return res.json(sessions);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Get session for a specific user
router.get('/mysessions', async (req, res) => {
    try {       
        const userId = req.user._id; // Assuming user is set in auth middleware

        if (!userId)   return res.status(400).json({ message: "User ID not provided" });

        const sessions = await Session.find({  userId });
        return res.json(sessions);
    }catch (error) {
        console.error("Error fetching session:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }       

});

//Get session by ID
router.get('/mysessions/:id', async (req, res) => {
    try {  
        const sessionId = req.params.id;
        const userId = req.user._id; // Assuming user is set in auth middleware

        if (!sessionId) return res.status(400).json({ message: "Session ID not provided" });

        const session = await Session.findOne({ _id: sessionId, user: userId });

        if (!session) return res.status(404).json({ message: "Session not found" });

        return res.json(session);  
    } catch (error) {
        console.error("Error fetching session:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }       

});

//Post Draft Sessions
router.post('/mysessions/save-draft', async (req, res) => {
    try {   
        const { title, tags, json_file_url } = req.body;
        const userId = req.user._id; // Assuming user is set in auth middleware

        const session = new Session({
            title,
            tags,
            userId: userId,
            status: 'draft',
            json_file_url: json_file_url || undefined
        });

        await session.save();
        return res.status(201).json({ message: "Session saved as draft", session });
    }catch (error) {
        console.error("Error creating session:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }   
});

//Post Published Sessions
router.post('/mysessions/publish', async (req, res) => {
    try {   
        const userId = req.user._id; // Assuming user is set in auth middleware
        const { title, tags, json_file_url } = req.body;
        const userName = req.user.name;
        const session = new Session({
            name: userName,
            title,
            tags,
            userId: userId,
            status: 'published',
            json_file_url: json_file_url || undefined
        });
        await session.save();
        return res.json({ message: "Session published successfully", session });
    } catch (error) {
        console.error("Error updating session:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }       
});

// Update session by ID
router.put('/mysessions/:id', async (req, res) => {
    try {
        const sessionId = req.params.id;
        const userId = req.user._id;
        const { title, tags, status, json_file_url } = req.body;

        if (!sessionId) return res.status(400).json({ message: "Session ID not provided" });

        // Ensure tags is a string
        const tagsString = Array.isArray(tags) ? tags.join(', ') : tags;

        const updateFields = { title, tags: tagsString, status, updated_at: new Date() };
        if (json_file_url !== undefined) updateFields.json_file_url = json_file_url;

        const updated = await Session.findOneAndUpdate(
            { _id: sessionId, userId },
            updateFields,
            { new: true }
        );

        if (!updated) return res.status(404).json({ message: "Session not found or not owned by user" });

        return res.json({ message: "Session updated", session: updated });
    } catch (error) {
        console.error("Error updating session:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

router.delete('/mysessions/:id', async (req, res) => {
    try {
        const sessionId = req.params.id;
        const userId = req.user._id;
        if (!sessionId) return res.status(400).json({ message: "Session ID not provided" });
        const deleted = await Session.findOneAndDelete({ _id: sessionId, userId });
        if (!deleted) return res.status(404).json({ message: "Session not found or not owned by user" });
        return res.json({ message: "Session deleted", session: deleted });
    } catch (error) {
        console.error("Error deleting session:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

export default router;  