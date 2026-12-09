import React, { useEffect } from 'react';

function CorsTest() {
  useEffect(() => {
    const testFetch = async () => {
      try {
        const url = 'http://localhost:4040/api/roles/';
        const response = await fetch(url);
        console.log('Status:', response.status);
        const data = await response.json();
        console.log('Data:', data);
      } catch (error) {
        console.error('Error:', error);
      }
    };
    testFetch();
  }, []);

  return <div>Revisa la consola (F12) para ver la conexión con el backend</div>;
}

export default CorsTest;