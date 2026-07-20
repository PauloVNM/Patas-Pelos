const petRepository = require('../repositories/pet.repository');

async function registerPet(userId, petData) {
  const currentPetCount = await petRepository.countByOwnerId(userId);

  if (currentPetCount >= 3) {
    throw new Error('MAX_PETS_REACHED');
  }

  const newPet = await petRepository.create({
    ...petData,
    ownerId: userId
  });

  return newPet;
}

async function listUserPets(userId) {
  return await petRepository.findByOwnerId(userId);
}

module.exports = {
  registerPet,
  listUserPets
};