const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Erro no formato do token' });
  }

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token mal formatado' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }

  try {
    const userExists = await User.findById(decoded.id).select('_id');
    if (!userExists) {
      return res.status(401).json({ error: 'Usuário não encontrado. Faça login novamente.' });
    }

    req.userId = decoded.id;
    return next();
  } catch (err) {
    return res.status(500).json({ error: 'Erro interno ao validar usuário' });
  }
};