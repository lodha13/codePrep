import { adminDb } from './firebase-admin';

export async function deleteQuiz(quizId: string): Promise<{ success: boolean; message?: string }> {
    if (!quizId) {
        return { success: false, message: 'Quiz ID is required.' };
    }

    try {
        const quizRef = adminDb.collection('quizzes').doc(quizId);
        const quizSnap = await quizRef.get();

        if (!quizSnap.exists) {
            return { success: false, message: 'Quiz not found.' };
        }

        const questionIds: string[] = quizSnap.data()?.questionIds || [];
        const batch = adminDb.batch();

        if (questionIds.length > 0) {
            for (let i = 0; i < questionIds.length; i += 30) {
                const chunk = questionIds.slice(i, i + 30);
                const snap = await adminDb.collection('questions').where('__name__', 'in', chunk).get();
                snap.forEach(d => batch.delete(d.ref));
            }
        }

        batch.delete(quizRef);
        await batch.commit();

        return { success: true, message: 'Quiz and all associated questions have been deleted.' };
    } catch (error) {
        console.error('Error deleting quiz:', error);
        return { success: false, message: 'An error occurred while deleting the quiz.' };
    }
}
