# Étape 1 : Build
FROM node:20-alpine AS build
WORKDIR /app

# --- AJOUT CRUCIAL ICI ---
# On déclare que cette variable sera passée au moment du build
ARG VITE_API_URL
# On l'injecte dans l'environnement pour que Vite puisse la voir
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm install
COPY . .

# On lance le build (Vite va maintenant voir la variable)
RUN npm run build

# Étape 2 : Serveur Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]