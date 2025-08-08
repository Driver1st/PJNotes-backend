const Note = require('../models/Note');

exports.getNotes = async (req, res) => {
  try {
    const { archived = false, range = '7d', page = 1 } = req.query;
    const userId = req.user.id;

    const now = new Date();
    let fromDate = new Date();

    switch (range) {
      case '1m': fromDate.setMonth(now.getMonth() - 1); break;
      case '3m': fromDate.setMonth(now.getMonth() - 3); break;
      case 'all': fromDate = new Date(0); break;
      default: fromDate.setDate(now.getDate() - 7);
    }

    const filter = {
      user: userId,
      archived: archived === 'true',
      createdAt: { $gte: fromDate }
    };

    const pageSize = 20;
    const skip = (page - 1) * pageSize;

    const notes = await Note.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize);

    res.json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка получения заметок' });
  }
};

exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Заметка не найдена' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка при получении заметки' });
  }
};

exports.createNote = async (req, res) => {
  try {
    const note = await Note.create({
      user: req.user.id,
      title: req.body.title || '',
      text: req.body.text || '',
      archived: false
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: 'Ошибка создания заметки' });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { title: req.body.title, text: req.body.text },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: 'Не удалось обновить' });
    res.json(note);
  } catch (err) {
    res.status(400).json({ message: 'Ошибка обновления заметки' });
  }
};

exports.archiveNote = async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { archived: true },
    { new: true }
  );
  res.json(note);
};

exports.restoreNote = async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { archived: false },
    { new: true }
  );
  res.json(note);
};

exports.deleteNote = async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
  if (!note || !note.archived) {
    return res.status(400).json({ message: 'Удаление доступно только для архивных заметок' });
  }
  await note.deleteOne();
  res.json({ message: 'Заметка удалена' });
};

exports.clearArchive = async (req, res) => {
  await Note.deleteMany({ user: req.user.id, archived: true });
  res.json({ message: 'Архив очищен' });
};
