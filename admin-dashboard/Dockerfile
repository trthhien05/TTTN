FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY dist .
# Copy custom nginx configuration for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

