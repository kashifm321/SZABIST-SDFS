'use server';

import type { AssessmentType, Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

async function saveFileLocally(file: File | null, type: string) {
  if (!file) return;
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const dir = join(process.cwd(), 'public', 'uploads', `${type.toLowerCase()}s`);
    await mkdir(dir, { recursive: true });
    const path = join(dir, file.name);
    await writeFile(path, buffer);
  } catch (e) {
    console.error('File write failed, skipping for serverless environments', e);
  }
}

export async function getAssessments(moduleId: number, type: string) {
  try {
    const assessments = await prisma.assessment.findMany({ where: { moduleId, type: type as AssessmentType, isAssigned: false }, orderBy: { sequenceNo: "asc" } });
    return { success: true, assessments };
  } catch (error: any) {
    console.error('Error fetching assessments:', error);
    return { error: 'Failed to fetch assessments.' };
  }
}

export async function getAssignedAssessments(moduleId: number, type: string) {
  try {
    const assessments = await prisma.assessment.findMany({ where: { moduleId, type: type as AssessmentType, isAssigned: true }, orderBy: { createdAt: "desc" } });
    return { success: true, assessments };
  } catch (error: any) {
    console.error('Error fetching assigned assessments:', error);
    return { error: 'Failed to fetch assigned assessments.' };
  }
}

export async function createAssessment(formData: FormData) {
  try {
    const rawModuleId = formData.get('moduleId');
    const rawMarks = formData.get('marks');
    const rawSeqNo = formData.get('sequenceNo');
    
    const moduleId = rawModuleId ? parseInt(rawModuleId as string) : 0;
    const type = formData.get('type') as string;
    const marks = rawMarks ? parseFloat(rawMarks as string) : 0;
    const sequenceNo = rawSeqNo ? parseInt(rawSeqNo as string) : null;
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    const time = formData.get('time') as string;
    const fileName = formData.get('fileName') as string;
    const fileData = formData.get('fileData') as File;
    const title = formData.get('title') as string | null;
    const isAssigned = formData.get('isAssigned') === 'true';

    if (!moduleId || !type) {
      return { error: 'Required fields (Module ID / Type) are missing.' };
    }

    // 1. Validation for unique structural assignments (Folder management)
    if (!isAssigned && sequenceNo !== null) {
      const existing = await prisma.assessment.findMany({ where: { moduleId, type: type as AssessmentType, sequenceNo, isAssigned: false }, select: { id: true } });

      if (existing && existing.length > 0) {
        return { error: `${type.charAt(0) + type.slice(1).toLowerCase()} ${sequenceNo} already exists. Please use a unique number.` };
      }
    }

    // 2. Save file
    if (fileName && fileData && fileData.size > 0) {
      await saveFileLocally(fileData, type);
    }

    const fileUrl = `/uploads/${type.toLowerCase()}s/${fileName}`;

    // 3. Insert
    await prisma.assessment.create({ data: { type: type as AssessmentType, sequenceNo, marks, startDate, endDate, time, fileUrl, fileName, title, isAssigned, moduleId } });

    const path = type === 'ASSIGNMENT' ? '/teacher/assignments' : 
                 type === 'QUIZ' ? '/teacher/quizzes' : 
                 type === 'MID_TERM' ? '/teacher/midterm' : '/teacher/finalterm';
    revalidatePath(path);
    revalidatePath(path + '/create');

    return { success: true };
  } catch (error: any) {
    console.error('Error creating assessment:', error);
    return { error: error.message || 'Server error occurred during creation.' };
  }
}

export async function editAssessment(formData: FormData) {
  try {
    const rawAssessmentId = formData.get('assessmentId');
    const rawMarks = formData.get('marks');
    const rawShowToStudent = formData.get('solutionShowToStudent');
    const title = formData.get('title') as string | null;
    
    const assessmentId = rawAssessmentId ? parseInt(rawAssessmentId as string) : 0;
    const type = formData.get('type') as string;
    const marks = rawMarks ? parseFloat(rawMarks as string) : undefined;
    const startDate = formData.get('startDate') as string | null;
    const endDate = formData.get('endDate') as string | null;
    const time = formData.get('time') as string | null;
    const fileName = formData.get('fileName') as string | null;
    const showToStudent = rawShowToStudent === 'true';

    if (!assessmentId) {
      return { error: 'Assessment ID is missing.' };
    }

    // Build incremental update
    const data: Prisma.AssessmentUpdateInput = {};

    if (marks !== undefined && !isNaN(marks)) {
      data.marks = marks;
    }
    if (title !== null && title !== undefined) {
      data.title = title;
    }
    if (startDate && startDate !== 'null' && startDate !== '') {
      data.startDate = startDate;
    }
    if (endDate && endDate !== 'null' && endDate !== '') {
      data.endDate = endDate;
    }
    if (time && time !== 'null' && time !== '') {
      data.time = time;
    }
    if (rawShowToStudent !== null) {
      data.solutionShowToStudent = showToStudent;
    }
    
    if (fileName && fileName !== 'null' && fileName !== '') {
      const fileData = formData.get('fileData') as File | null;
      if (fileData && fileData.size > 0) {
        await saveFileLocally(fileData, type);
        const fileUrl = `/uploads/${type.toLowerCase()}s/${fileName}`;
        data.fileName = fileName;
        data.fileUrl = fileUrl;
      }
    }



    await prisma.assessment.update({ where: { id: assessmentId }, data });

    const path = type === 'ASSIGNMENT' ? '/teacher/assignments' : 
                 type === 'QUIZ' ? '/teacher/quizzes' : 
                 type === 'MID_TERM' ? '/teacher/midterm' : '/teacher/finalterm';
    revalidatePath(path);
    revalidatePath(path + '/create');

    return { success: true };
  } catch (error: any) {
    console.error('Error updating assessment:', error);
    return { error: error.message || 'Internal Server Error' };
  }
}

export async function deleteAssessment(id: number, type: string) {
  try {
    await prisma.assessment.delete({ where: { id } });

    const path = type === 'ASSIGNMENT' ? '/teacher/assignments' : 
                 type === 'QUIZ' ? '/teacher/quizzes' : 
                 type === 'MID_TERM' ? '/teacher/midterm' : '/teacher/finalterm';
    revalidatePath(path);
    revalidatePath(path + '/create');

    return { success: true };
  } catch (error: any) {
    console.error('Error deleting assessment:', error);
    return { error: 'Failed to delete assessment.' };
  }
}

export async function updateAssessmentSolution(formData: FormData) {
  const assessmentId = parseInt(formData.get('assessmentId') as string);
  const solutionType = formData.get('solutionType') as string;
  const fileName = formData.get('fileName') as string;
  const fileData = formData.get('fileData') as File | null;
  const showToStudent = formData.get('showToStudent') === 'true';

  try {
    const check = await prisma.assessment.findMany({ where: { id: assessmentId } });
    let typeContext = 'assignment';
    if (check.length > 0) {
      typeContext = check[0].type;
    }
    
    if (fileData && fileData.size > 0) {
      await saveFileLocally(fileData, typeContext);
    }
    
    const data: Prisma.AssessmentUpdateInput = {};
    if (solutionType === 'solution') {
      data.solutionFileName = fileName;
      data.solutionShowToStudent = showToStudent;
    } else if (solutionType === 'best') data.bestFileName = fileName;
    else if (solutionType === 'avg') data.avgFileName = fileName;
    else if (solutionType === 'worst') data.worstFileName = fileName;
    else return { error: 'Invalid solution type.' };

    await prisma.assessment.update({ where: { id: assessmentId }, data });

    const path = typeContext === 'ASSIGNMENT' ? '/teacher/assignments' : 
                 typeContext === 'QUIZ' ? '/teacher/quizzes' : 
                 typeContext === 'MID_TERM' ? '/teacher/midterm' : '/teacher/finalterm';
    revalidatePath(path);

    return { success: true };
  } catch (error: any) {
    console.error('Error updating solution:', error);
    return { error: 'Failed to update solution file.' };
  }
}
