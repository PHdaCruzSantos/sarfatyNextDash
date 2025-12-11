export interface User {
  email: string;
  name: string;
  token: string;
}

export const login = async (email: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Fake validation
      if (email && password) {
         // In a real app, backend validation happens here
         // For demo, we accept any non-empty input
         resolve({
            email,
            name: email.split('@')[0], // Fake name from email
            token: 'fake-jwt-token-' + Date.now()
         });
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 1000); // Simulate network delay
  });
};
