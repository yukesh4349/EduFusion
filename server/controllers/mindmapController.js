const Mindmap = require('../models/Mindmap');
const Progress = require('../models/Progress');
const User = require('../models/User');
const gemini = require('../services/gemini');

exports.generateMindmap = async (req, res) => {
    const { topic } = req.body;
    try {
        const prompt = `Generate a simplified, visually attractive mind map for "${topic}".
    Focus ONLY on key concepts and main branches. Avoid excessive text or too many child nodes.
    Limit to 3-4 main branches and 2-3 sub-nodes per branch maximum.
    Return a JSON object compatible with Cytoscape.js elements format:
    {
      "nodes": [
        { "data": { "id": "root", "label": "${topic}", "type": "root" } },
        { "data": { "id": "sub1", "label": "Main Concept 1", "type": "main" } },
         { "data": { "id": "sub1-1", "label": "Key Detail", "type": "sub" } }
      ],
      "edges": [
        { "data": { "source": "root", "target": "sub1" } }
      ]
    }
    Ensure the structure is clean and hierarchical.`;

        const mapData = await gemini.generateJSON(prompt);

        const mindmap = new Mindmap({
            userId: req.user.id,
            topic,
            data: mapData
        });
        await mindmap.save();

        // Gamification
        const user = await User.findById(req.user.id);
        user.xp += 25;
        if (!user.achievements.includes('Mindmap Master')) {
            // Logic to check count could be added here
            user.achievements.push('Mindmap Master'); // Simplified for now
        }
        await user.save();

        await Progress.create({
            userId: req.user.id,
            action: 'mindmap_generated',
            xpGained: 25,
            details: `Generated mind map for ${topic}`
        });

        res.json({ mindmap, xpGained: 25 });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getMindmap = async (req, res) => {
    try {
        const mindmap = await Mindmap.findById(req.params.id);
        if (!mindmap) return res.status(404).json({ msg: 'Mindmap not found' });
        if (mindmap.userId.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });
        res.json(mindmap);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
