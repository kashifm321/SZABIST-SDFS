'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getSubmissionDetails(assessmentId: number) {
  try {
    const assessments = await prisma.assessment.findMany({ where: { id: assessmentId } });

    if (!assessments || assessments.length === 0) return { error: 'Assessment not found.' };
    const assessment = assessments[0];

    // 2. Get all students enrolled in this module
    // We join User with StudentEnrollment to get student details
    const enrollments = await prisma.user.findMany({
      where: { enrollments: { some: { moduleId: assessment.moduleId } } },
      select: { id: true, name: true, registrationNumber: true, email: true }
    });

    // 3. Get all submissions for this assessment
    const submissions = await prisma.submission.findMany({ where: { assessmentId } });

    // 4. Map them together
    const data = enrollments.map(student => {
      const sub = submissions.find(s => s.studentId === student.id);
      return {
        studentId: student.id,
        regNo: student.registrationNumber || 'N/A',
        name: student.name,
        submissionId: sub?.id || null,
        fileName: sub?.fileName || null,
        fileUrl: sub?.fileUrl || null,
        marksObtained: sub?.marksObtained ?? null,
        submittedAt: sub?.submittedAt || null,
        status: sub ? 'Submitted' : 'Pending'
      };
    });

    return { 
      success: true, 
      submissions: data,
      assessment: {
        id: assessment.id,
        title: assessment.title || `${assessment.type} ${assessment.sequenceNo || ''}`,
        totalMarks: assessment.marks,
        type: assessment.type
      }
    };
  } catch (error: any) {
    console.error('Error fetching submissions:', error);
    return { error: 'Failed to load submission data.' };
  }
}

export async function gradeSubmission(submissionData: { 
  studentId: number, 
  assessmentId: number, 
  marks: number, 
  feedback?: string 
}) {
  try {
    const { studentId, assessmentId, marks, feedback } = submissionData;

    await prisma.submission.upsert({
      where: { studentId_assessmentId: { studentId, assessmentId } },
      create: { studentId, assessmentId, marksObtained: marks, feedback: feedback || '' },
      update: { marksObtained: marks, feedback: feedback || '' }
    });

    revalidatePath('/teacher/assignments/submissions');
    revalidatePath('/teacher/quizzes/submissions');
    
    return { success: true, message: 'Grade updated successfully.' };
  } catch (error: any) {
    console.error('Grading error:', error);
    return { error: 'Failed to update grade.' };
  }
}
