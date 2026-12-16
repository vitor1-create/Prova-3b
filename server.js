const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const CHAVE_SECRETA = "minha_chave_secreta";
const MARCAS = ["Toyota", "Volkswagen", "Ford", "Honda", "Hyundai", "Chevrolet", "Nissan", "BMW", "Mercedes-Benz", "Kia"];

let veiculos = [];

function verificarToken(req, res, next) {
    const auth = req.headers.authorization;
    const cookie = req.headers.cookie;
    let token = auth ? auth.replace('Bearer ', '') : null;

    if (!token && cookie) {
        const item = cookie.split(';').find(c => c.trim().startsWith('token='));
        if (item) token = item.split('=')[1];
    }

    if (!token) {
        if (req.path.endsWith('.html')) return res.redirect('/login.html');
        return res.status(401).json({ mensagem: "Acesso negado" });
    }

    jwt.verify(token, CHAVE_SECRETA, function(err, decoded) {
        if (err) {
            if (req.path.endsWith('.html')) return res.redirect('/login.html');
            return res.status(403).json({ mensagem: "Token inválido" });
        }
        req.usuario = decoded;
        next();
    });
}

app.get('/', function(req, res) {
    res.redirect('/login.html');
});

app.get('/principal.html', verificarToken, function(req, res) {
    res.sendFile(__dirname + '/principal.html');
});

app.get('/veiculos.html', verificarToken, function(req, res) {
    res.sendFile(__dirname + '/veiculos.html');
});

app.use(express.static(__dirname));

app.post('/login', function(req, res) {
    const { usuario, senha } = req.body;
    if (usuario === "admin" && senha === "1234") {
        const token = jwt.sign({ usuario }, CHAVE_SECRETA, { expiresIn: '1h' });
        return res.json({ token });
    }
    res.status(401).json({ mensagem: "Usuário ou senha inválidos" });
});

app.get('/veiculos', verificarToken, function(req, res) {
    res.json(veiculos);
});

app.post('/veiculos', verificarToken, function(req, res) {
    const { chassi, modelo, ano, marca } = req.body;
    if (!chassi || !modelo || !ano || !marca || !MARCAS.includes(marca)) {
        return res.status(400).json({ mensagem: "Dados inválidos" });
    }
    if (veiculos.some(v => v.chassi === chassi)) {
        return res.status(400).json({ mensagem: "Chassi já cadastrado" });
    }
    veiculos.push({ chassi, modelo, ano, marca });
    res.status(201).json({ mensagem: "Veículo inserido com sucesso!" });
});

app.put('/veiculos/:chassi', verificarToken, function(req, res) {
    const { chassi } = req.params;
    const { modelo, ano, marca } = req.body;
    if (!modelo || !ano || !marca || !MARCAS.includes(marca)) {
        return res.status(400).json({ mensagem: "Preencha todos os dados válidos" });
    }
    const index = veiculos.findIndex(v => v.chassi === chassi);
    if (index === -1) return res.status(404).json({ mensagem: "Veículo não encontrado" });

    veiculos[index] = { chassi, modelo, ano, marca };
    res.json({ mensagem: "Veículo atualizado com sucesso!" });
});

app.patch('/veiculos/:chassi', verificarToken, function(req, res) {
    const { chassi } = req.params;
    const { modelo, ano, marca } = req.body;
    if (marca && !MARCAS.includes(marca)) {
        return res.status(400).json({ mensagem: "Marca inválida" });
    }
    const veiculo = veiculos.find(v => v.chassi === chassi);
    if (!veiculo) return res.status(404).json({ mensagem: "Veículo não encontrado" });

    if (modelo) veiculo.modelo = modelo;
    if (ano) veiculo.ano = ano;
    if (marca) veiculo.marca = marca;
    res.json({ mensagem: "Veículo alterado com sucesso!" });
});

app.delete('/veiculos/:chassi', verificarToken, function(req, res) {
    const { chassi } = req.params;
    const index = veiculos.findIndex(v => v.chassi === chassi);
    if (index === -1) return res.status(404).json({ mensagem: "Veículo não encontrado" });

    veiculos.splice(index, 1);
    res.json({ mensagem: "Veículo excluído com sucesso!" });
});

app.listen(3000, function() {
    console.log("Servidor rodando na porta 3000");
});