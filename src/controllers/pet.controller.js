const petService = require('../services/pet.service');

async function create(req, res) {
  try {
    const userId = req.user.id;
    const { name, species, breed, age } = req.body;

    const pet = await petService.registerPet(userId, { name, species, breed, age });
    
    res.status(201).json(pet);
  } catch (error) {
    if (error.message === 'MAX_PETS_REACHED') {
      return res.status(422).json({ error: 'Unprocessable Entity. Maximum limit of 3 pets reached.' });
    }
    console.error('Create pet error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

async function list(req, res) {
  try {
    const userId = req.user.id;
    const pets = await petService.listUserPets(userId);
    
    res.status(200).json(pets);
  } catch (error) {
    console.error('List pets error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
}

module.exports = {
  create,
  list
};