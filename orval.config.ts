import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: 'http://localhost:3001/api-docs-json', 
    output: {
      target: './src/services/api.generated.ts',
      prettier: true,
      client: 'react-query',
      override: {
        query: {
          useQuery: true,
          useMutation: true,
        },
        mutator: {
          path: './src/lib/api-mutator.ts',
          name: 'apiInstance',
        },
      },
    },
  },
});