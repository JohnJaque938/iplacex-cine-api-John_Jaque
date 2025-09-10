import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Actor } from './actor.js'

const actorCollection = client.db('cine-db').collection('actores')
const peliculaCollection = client.db('cine-db').collection('peliculas')

// Función Para Insertar Un Actor
async function handleInsertActorRequest(req, res){
    let data = req.body
    let actor = Actor

    try {
        let oid = ObjectId.createFromHexString(data.idPelicula)

        await peliculaCollection.findOne({ _id: oid })
        .then(async (pelicula) => {
            if (pelicula === null) {
                return res.status(404).send('La pelicula no existe')
            }

            actor.idPelicula = data.idPelicula
            actor.nombre = data.nombre
            actor.edad = data.edad
            actor.estaRetirado = data.estaRetirado
            actor.premios = data.premios

            await actorCollection.insertOne(actor)
            .then((data) => {
                if (data === null) return res.status(400).send('Error al querer guardar el registro')
                
                return res.status(201).send(data)
            })
            .catch((e) => { return res.status(500).send({ error: e}) })
        })
        .catch((e) => { return res.status(500).send({ error: e}) })
    }catch(e){
        return res.status(400).send('Id de la pelicula mal formado')
    }
}
// Función Para Obtener Todos Los Registros De Actores
async function handleGetActoresRequest(req, res){
    await actorCollection.find({}).toArray()
    .then((data) => { return res.status(200).send(data) })
    .catch((e) => { return res.status(500).send({ error: e})})
}
// Función Para Obtener Un registro A Partir De Su ID
async function handleGetActorByIdRequest(req, res){
    let id = req.params.id

    try{
        let oid = ObjectId.createFromHexString(id)

        await actorCollection.findOne({ _id: oid })
        .then((data) => {
            if(data === null) return res.status(404).send(data)
            
            return res.status(200).send(data)
        })
        .catch((e) => {
            return res.status(500).send({ error: e.code })
        })
    }catch(e){
        return res.status(400).send("Id del Actor mal formado")
    }

    await actorCollection.findOne({ _id: oid })
}
// Función Para Obtener Todos Los Registros De Actores De Una Pelicula Por Su ID
async function handleGetActoresByPeliculaIdRequest(req, res){
    let peliculaId = req.params.pelicula.trim();

    await actorCollection.find({ idPelicula: peliculaId }).toArray()
    .then((data) => { return res.status(200).send(data) })
    .catch((e) => { return res.status(500).send({ error: e }) })
}

export default {
    handleInsertActorRequest,
    handleGetActoresRequest,
    handleGetActorByIdRequest,
    handleGetActoresByPeliculaIdRequest
}