
import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2).max(100),

  description: z.string().trim().min(5).max(500),

  price: z.number().positive().finite().max(1000000),
  category: z.string().trim().min(2).max(50),

  inStock: z.boolean()
}).strict();
