const fantasyPointsCache = new Map();

/**
 * Load all fantasy point systems into memory (ALL categories)
 */
async function loadFantasyPoints(model) {
  fantasyPointsCache.clear();

  let configs = await model.fantasyPoints.find({}).lean();
  // console.log("configs",JSON.stringify(configs,null,2));
  configs?.forEach(cfg => {
    let categoryMap = {};

    (cfg?.point_system || []).forEach(cat => {
      categoryMap[cat?.category] = cat?.points_data || [];
    });
    fantasyPointsCache.set(cfg?.format, categoryMap);
  });
  console.log("✅ All fantasy points cache refreshed");
}

/**
 * Get rules by format and category
 */
async function getFantasyPointsByCategory(format, category) {
  const formatData = fantasyPointsCache.get(format);
  return formatData?.[category] || [];
}

module.exports = {
  loadFantasyPoints,
  getFantasyPointsByCategory
};
