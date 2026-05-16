# Imagem de desenvolvimento para a aplicação Next.js
FROM node:20-alpine

WORKDIR /app

# Dependências instaladas antes do código para aproveitar cache de camadas
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
