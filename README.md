# 🎵 Musical Notes

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)  
🔗 [Acesse o site](https://musical-notes.netlify.app/)

## 📖 Visão Geral

**Musical Notes** é uma aplicação web interativa para explorar notas musicais e escalas. Ideal para músicos, estudantes e entusiastas que desejam aprender teoria musical de forma visual e intuitiva.

## ✨ Funcionalidades

- 🎤 **Afinador por microfone**: detecta a nota tocada em tempo real (frequência em Hz e desvio em cents, com medidor visual de bemol/afinado/sustenido), usando a Web Audio API — o áudio é analisado no próprio navegador, sem gravar nem enviar nada
- 🎸 Notas de referência das cordas do violão (afinações E e D)
- 🎼 Visualização gráfica de notas em escalas musicais
- 🎹 Botões interativos com som (clique com o mouse)
- 🎚️ **Seletor de timbre** nas abas Escalas e Acordes: violão (nylon) ou teclado (piano), com a escolha salva no navegador — o afinador continua só violão
- 🖐️ **Diagrama do acorde** conforme o instrumento: no violão, digitação no braço (cordas, casas, pestana, dedos quando conhecidos) garantida exata por testes nas 132 combinações de tônica × qualidade — só notas do acorde, todas presentes; no teclado, as teclas do acorde destacadas em posição fundamental. Botão "Tocar acorde" para conferir pelo ouvido
- 🔁 Seleção de modos e tonalidades (maior, menor, pentatônica, etc.)
- 🧠 Ferramentas para estudo e prática musical
- 📱 Interface responsiva e acessível via navegador

## 🚀 Demonstração ao Vivo

🔗 https://musical-notes.netlify.app/

## 🛠 Tecnologias Utilizadas

- React (Create React App)
- HTML5 e CSS3
- JavaScript (Web Audio API para o afinador)
- Deploy: [Netlify](https://www.netlify.com/)

## 📦 Como Rodar Localmente

```bash
# Clone o repositório
git clone https://github.com/scatrus/music-notes.git
cd music-notes

# Instale as dependências
npm install

# Rode o projeto
npm start
```

## Prévias

![Preview](https://github.com/user-attachments/assets/d2b2e769-1adb-4041-abee-fe27835abf4a)

![Preview](https://github.com/user-attachments/assets/70ff8059-4d31-4640-b337-81a2efc3dd57)

![Preview](https://github.com/user-attachments/assets/626e0f0f-fa84-453d-8edf-a4a5fe1bb787)


> ⚠️ O afinador por microfone exige um contexto seguro: funciona no site publicado (HTTPS) e em `http://localhost`, mas o navegador bloqueia o microfone em páginas HTTP comuns.
