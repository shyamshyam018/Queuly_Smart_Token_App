export const generateToken = () => `Q-${Math.floor(1000 + Math.random() * 9000)}`;
export const generateTag = () => `TAG-${Date.now().toString().slice(-6)}`;

export const saveUserToQueue = (queueId, userData) => {
  const savedUsers = JSON.parse(localStorage.getItem(`queueUsers-${queueId}`) || "[]");
  localStorage.setItem(`queueUsers-${queueId}`, JSON.stringify([...savedUsers, userData]));
};

export const getUserByTag = (queueId, tag) => {
  const users = JSON.parse(localStorage.getItem(`queueUsers-${queueId}`) || "[]");
  return users.find(u => u.tag === tag);
};
