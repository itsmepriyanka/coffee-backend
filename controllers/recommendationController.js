// const Product = require("../models/productModel");
// const User = require("../models/userModel");

// // Cosine similarity helpers
// function getFeatureVector(text) {
//   const words = text.toLowerCase().split(/\W+/);
//   const wordSet = Array.from(new Set(words));
//   return wordSet.map((word) => (words.includes(word) ? 1 : 0));
// }

// function cosineSimilarity(vecA, vecB) {
//   const dot = vecA.reduce((sum, val, i) => sum + val * vecB[i], 0);
//   const magA = Math.sqrt(vecA.reduce((sum, val) => sum + val * val, 0));
//   const magB = Math.sqrt(vecB.reduce((sum, val) => sum + val * val, 0));
//   if (magA === 0 || magB === 0) return 0;
//   return dot / (magA * magB);
// }

// // 1. Content-Based Filtering
// const getContentRecommendations = async (req, res) => {
//   try {
//     const { productId } = req.params;
//     const baseProduct = await Product.findById(productId);
//     if (!baseProduct)
//       return res.status(404).json({ message: "Product not found" });

//     const baseVector = getFeatureVector(baseProduct.description);
//     const products = await Product.find({ _id: { $ne: productId } });

//     const scored = products.map((prod) => {
//       const sim = cosineSimilarity(
//         baseVector,
//         getFeatureVector(prod.description)
//       );
//       return { product: prod, similarity: sim };
//     });

//     const recommendations = scored
//       .sort((a, b) => b.similarity - a.similarity)
//       .slice(0, 5)
//       .map((p) => p.product);

//     res.json({ recommendations });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

// // 2. Collaborative Filtering
// const getCollaborativeRecommendations = async (req, res) => {
//   try {
//     const { userId } = req.params;
//     const user = await User.findById(userId).populate("history");
//     if (!user || user.history.length === 0) {
//       return res.status(404).json({ message: "User has no history" });
//     }

//     const allUsers = await User.find({ _id: { $ne: userId } }).populate(
//       "history"
//     );

//     const similarityScores = allUsers.map((otherUser) => {
//       const common = otherUser.history.filter((p) =>
//         user.history.map((i) => i._id.toString()).includes(p._id.toString())
//       );
//       return { user: otherUser, score: common.length };
//     });

//     const topUser = similarityScores.sort((a, b) => b.score - a.score)[0];
//     const recommended = topUser?.user.history.filter(
//       (p) =>
//         !user.history.map((i) => i._id.toString()).includes(p._id.toString())
//     );

//     res.json({ recommendations: recommended || [] });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

// // 3. Discount Engine
// const getDiscountRecommendations = async (req, res) => {
//   try {
//     const products = await Product.find();
//     const recommended = products
//       .filter((p) => p.rating >= 4 && p.countInStock <= 10)
//       .map((p) => ({
//         ...p.toObject(),
//         discount: "10% OFF",
//       }));
//     res.json({ recommendations: recommended });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

// module.exports = {
//   getContentRecommendations,
//   getCollaborativeRecommendations,
//   getDiscountRecommendations,
// };

// controllers/recommendationController.js
const Product = require("../models/productModel");
const User = require("../models/userModel");

// --- helpers ---
const STOP = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "of",
  "to",
  "for",
  "with",
  "from",
  "in",
  "on",
  "by",
  "is",
  "are",
  "be",
  "this",
  "that",
  "these",
  "those",
  "as",
  "at",
  "it",
  "its",
  "into",
  "their",
  "our",
  "your",
  "yours",
]);

function tokenize(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !STOP.has(w));
}

function termFreq(tokens, vocab) {
  const counts = new Map();
  tokens.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
  return vocab.map((w) => counts.get(w) || 0);
}

function cosineSimilarity(vecA, vecB) {
  let dot = 0,
    magA = 0,
    magB = 0;
  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i],
      b = vecB[i];
    dot += a * b;
    magA += a * a;
    magB += b * b;
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function asText(p) {
  // include more signals than description
  return [p.name, p.description, p.origin, p.flavor_notes, p.category?.name]
    .filter(Boolean)
    .join(" ");
}

// --- 1. Content-Based with similarity score ---
const getContentRecommendations = async (req, res) => {
  try {
    const { productId } = req.params;
    const base = await Product.findById(productId);
    if (!base) return res.status(404).json({ message: "Product not found" });

    const baseTokens = tokenize(asText(base));
    const others = await Product.find({ _id: { $ne: productId } });

    const scored = others.map((prod) => {
      const candTokens = tokenize(asText(prod));
      // pair-specific vocabulary so vectors align
      const vocab = Array.from(new Set([...baseTokens, ...candTokens]));
      const vA = termFreq(baseTokens, vocab);
      const vB = termFreq(candTokens, vocab);
      const sim = cosineSimilarity(vA, vB); // 0..1
      return { product: prod, similarity: sim };
    });

    const recommendations = scored
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    // Return product + similarity
    res.json({ recommendations });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// --- 2. Collaborative (unchanged) ---
const getCollaborativeRecommendations = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).populate("history");
    if (!user || user.history.length === 0) {
      return res.status(404).json({ message: "User has no history" });
    }

    const allUsers = await User.find({ _id: { $ne: userId } }).populate(
      "history"
    );
    const similarityScores = allUsers.map((otherUser) => {
      const common = otherUser.history.filter((p) =>
        user.history.map((i) => i._id.toString()).includes(p._id.toString())
      );
      return { user: otherUser, score: common.length };
    });

    const topUser = similarityScores.sort((a, b) => b.score - a.score)[0];
    const recommended = topUser?.user.history.filter(
      (p) =>
        !user.history.map((i) => i._id.toString()).includes(p._id.toString())
    );

    res.json({
      recommendations: (recommended || []).map((p) => ({
        product: p,
        similarity: null,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- 3. Discount Engine (unchanged) ---
const getDiscountRecommendations = async (req, res) => {
  try {
    const products = await Product.find();
    const recommended = products
      .filter((p) => p.rating >= 4 && p.countInStock <= 10)
      .map((p) => ({ product: p, similarity: null, discount: "10% OFF" }));
    res.json({ recommendations: recommended });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getContentRecommendations,
  getCollaborativeRecommendations,
  getDiscountRecommendations,
};
