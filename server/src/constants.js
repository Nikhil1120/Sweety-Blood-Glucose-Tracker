const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];

const duplicateSlotMessage = (slot) => {
  const article = slot.startsWith("After") ? "an" : "a";
  return `You already have ${article} ${slot} reading for this date.`;
};

module.exports = { SLOTS, duplicateSlotMessage };
