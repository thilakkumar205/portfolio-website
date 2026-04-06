FROM nginx:alpine

# Remove default nginx static files
RUN rm -rf /usr/share/nginx/html/*

# Copy your portfolio files
COPY . /usr/share/nginx/html

# Expose port
EXPOSE 80