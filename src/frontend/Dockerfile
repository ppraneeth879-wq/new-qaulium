FROM node:20-alpine AS frontend_build
ARG BACKEND_URL=http://localhost:7860
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build with QAULIUM-first config while preserving legacy key compatibility.
RUN QAULIUM_BACKEND_URL=${BACKEND_URL} BACKEND_URL=${BACKEND_URL} npm run build

FROM nginx:alpine
COPY --from=frontend_build /app/build/ /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]