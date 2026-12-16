const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const CHAVE_SECRETA = "minha_chave_secreta";

let veiculos = [
    { chassi: "123", modelo: "Corolla", ano: "2020", marca: "Toyota" }
];

app.post('/login', function(req, res) {
    const usuario = req.body.usuario;
    const senha = req.body.senha;

    if (usuario === "admin" && senha === "1234") {
        const token = jwt.sign({ usuario: usuario }, CHAVE_SECRETA, { expiresIn: '1h' });
        return res.json({ token: token });
    }
    return res.status(401).json({ mensagem: "Usuário ou senha inválidos" });
});

app.get('/veiculos', function(req, res) {
    res.json(veiculos);
});

app.post('/veiculos', function(req, res) {
    const novoVeiculo = req.body;
    veiculos.push(novoVeiculo);
    res.json({ mensagem: "Veículo inserido com sucesso!" });
});

app.put('/veiculos/:chassi', function(req, res) {
    const chassi = req.params.chassi;
    for (let i = 0; i < veiculos.length; i++) {
        if (veiculos[i].chassi === chassi) {
            veiculos[i] = req.body;
            return res.json({ mensagem: "Veículo atualizado por completo!" });
        }
    }
    res.status(404).json({ mensagem: "Veículo não encontrado" });
});

app.patch('/veiculos/:chassi', function(req, res) {
    const chassi = req.params.chassi;
    for (let i = 0; i < veiculos.length; i++) {
        if (veiculos[i].chassi === chassi) {
            if (req.body.modelo) veiculos[i].modelo = req.body.modelo;
            if (req.body.ano) veiculos[i].ano = req.body.ano;
            if (req.body.marca) veiculos[i].marca = req.body.marca;
            return res.json({ mensagem: "Atributo do veículo alterado com sucesso!" });
        }
    }
    res.status(404).json({ mensagem: "Veículo não encontrado" });
});

app.delete('/veiculos/:chassi', function(req, res) {
    const chassi = req.params.chassi;
    veiculos = veiculos.filter(function(v) {
        return v.chassi !== chassi;
    });
    res.json({ mensagem: "Veículo excluído com sucesso!" });
});

app.listen(3000, function() {
    console.log("Servidor rodando na porta 3000");
});