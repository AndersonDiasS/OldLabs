# OldLabs

App React Native simples para controlar inventario de venda de produtos sem backend.

## O que faz
- cadastra itens com nome, modelo, estado e localidade
- calcula automaticamente lucro por item
- mostra totais consolidados
- persiste os dados localmente em um arquivo Markdown no dispositivo

## Rodar
1. `npm install`
2. `npm start`

## Persistencia
- O app salva a lista em `oldlabs-inventory.md` usando `expo-file-system`.
- Nao depende de backend para listar, criar ou remover itens.
