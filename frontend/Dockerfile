# Base image
FROM node:18-slim

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package.json .
# Using --legacy-peer-deps for compatibility with some older react-scripts versions
RUN npm install --legacy-peer-deps

# Copy all files
COPY . .

# Build the app (optional, but requested compose up --build usually implies dev or light prod)
# We will use npm start for simplicity in this DBMS project context
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
