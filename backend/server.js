const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect('mongodb://127.0.0.1:27017/taller_tokens')
  .then(() => console.log('🍃 Conectado con éxito a MongoDB -> taller_tokens'))
  .catch(err => console.error('❌ Error al conectar a MongoDB:', err));

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true },
  token: String
});
const User = mongoose.model('User', UserSchema);

app.post('/api/register', async (req, res) => {
  try {
    const { username, email } = req.body;
    const nuevoToken = `tkn_${Math.random().toString(36).substr(2, 9)}`;

    const nuevoUsuario = new User({ username, email, token: nuevoToken });
    await nuevoUsuario.save();

    console.log(`👤 Usuario registrado: ${username} | Token generado: ${nuevoToken}`);
    res.status(201).json({ message: 'Usuario registrado con éxito', token: nuevoToken });
  } catch (error) {
    res.status(500).json({ error: 'Error interno en el servidor' });
  }
});

const typeDefs = `#graphql
  type User {
    id: ID!
    username: String!
    email: String!
    token: String
  }

  type Query {
    users: [User]
    user(id: ID!): User
  }

  type Mutation {
    crearUsuario(username: String!, email: String!): User
    actualizarUsuario(id: ID!, username: String, email: String): User
    borrarUsuario(id: ID!): Boolean
  }
`;

const resolvers = {
  Query: {
    users: async () => {
      console.log('📊 Consulta GraphQL activa: Leyendo colección "users"...');
      return await User.find();
    },
    user: async (_parent, { id }) => {
      console.log(`📊 Consulta GraphQL: buscando usuario ${id}`);
      return await User.findById(id);
    }
  },

  Mutation: {
    crearUsuario: async (_parent, { username, email }) => {
      const nuevoToken = `tkn_${Math.random().toString(36).substr(2, 9)}`;
      const nuevoUsuario = new User({ username, email, token: nuevoToken });
      await nuevoUsuario.save();
      console.log(`➕ Usuario creado desde GraphQL: ${username}`);
      return nuevoUsuario;
    },
    actualizarUsuario: async (_parent, { id, username, email }) => {
      const cambios = {};
      if (username) cambios.username = username;
      if (email) cambios.email = email;

      const usuarioActualizado = await User.findByIdAndUpdate(id, cambios, {
        new: true
      });
      console.log(`✏️ Usuario actualizado: ${id}`);
      return usuarioActualizado;
    },
    borrarUsuario: async (_parent, { id }) => {
      const resultado = await User.findByIdAndDelete(id);
      console.log(`🗑️ Usuario borrado: ${id}`);
      return !!resultado;
    }
  }
};

const server = new ApolloServer({ typeDefs, resolvers });

async function startServer() {
  await server.start();

  app.use('/graphql', (req, res, next) => {
    if (!req.body) req.body = {};
    next();
  });

  app.use('/graphql', cors(), express.json(), expressMiddleware(server));

  app.listen(4000, () => {
    console.log('🚀 Servidor corriendo en http://localhost:4000');
    console.log('📊 GraphQL Sandbox: http://localhost:4000/graphql');
  });
}

startServer();