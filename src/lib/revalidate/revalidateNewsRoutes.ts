import { revalidatePath } from 'next/cache';

export async function revalidateNewsRoutes() {
  try {
    revalidatePath('/');
    revalidatePath('/news');
    revalidatePath('/models');
    revalidatePath('/companies');
    revalidatePath('/research');
    console.log('Successfully revalidated news routes');
  } catch (error) {
    console.error('Failed to revalidate news routes:', error);
  }
}
