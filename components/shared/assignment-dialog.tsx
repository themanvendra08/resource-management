'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { assignmentSchema } from '@/lib/validations';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import type { Employee, Project, Assignment } from '@/lib/types';

type AssignmentFormData = z.infer<typeof assignmentSchema>;

interface AssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
  employeeId?: string;
  onSuccess?: () => void;
}

export function AssignmentDialog({
  open,
  onOpenChange,
  projectId,
  employeeId,
  onSuccess,
}: AssignmentDialogProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      projectId: projectId || '',
      employeeId: employeeId || '',
      allocationPercentage: 50,
      role: 'Developer',
    },
  });

  useEffect(() => {
    if (open) {
      fetch('/api/projects')
        .then((res) => res.json())
        .then((data) => setProjects(data))
        .catch(() => setProjects([]));

      fetch('/api/employees')
        .then((res) => res.json())
        .then((data) => setEmployees(data))
        .catch(() => setEmployees([]));

      if (projectId) setValue('projectId', projectId);
      if (employeeId) setValue('employeeId', employeeId);
    } else {
      reset();
    }
  }, [open, projectId, employeeId, setValue, reset]);

  const onSubmit = async (data: AssignmentFormData) => {
    setLoading(true);
    try {
      // Check for conflicts
      const existingAssignments = await fetch(
        `/api/assignments?employeeId=${data.employeeId}`
      ).then((res) => res.json());

      const conflicts = existingAssignments.filter(
        (a: Assignment) =>
          a.projectId !== data.projectId &&
          ((new Date(a.startDate) <= new Date(data.endDate) &&
            new Date(a.endDate) >= new Date(data.startDate)) ||
            (new Date(data.startDate) <= new Date(a.endDate) &&
              new Date(data.endDate) >= new Date(a.startDate)))
      );

      const totalAllocation = existingAssignments
        .filter((a: Assignment) => a.projectId !== data.projectId)
        .reduce((sum: number, a: Assignment) => sum + a.allocationPercentage, 0) +
        data.allocationPercentage;

      if (conflicts.length > 0) {
        toast.warning('Overlapping assignments detected');
      }

      if (totalAllocation > 100) {
        toast.warning('Total allocation exceeds 100%');
      }

      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create assignment');
      }

      toast.success('Employee assigned successfully');
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to create assignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Assign Employee to Project</DialogTitle>
          <DialogDescription>
            Assign an employee to a project with a specific role and allocation.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectId">Project *</Label>
            <Select
              value={watch('projectId')}
              onValueChange={(value) => setValue('projectId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="employeeId">Employee *</Label>
            <Select
              value={watch('employeeId')}
              onValueChange={(value) => setValue('employeeId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={employee.id}>
                    {employee.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role *</Label>
            <Input
              id="role"
              {...register('role')}
              placeholder="Developer, Designer, etc."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                {...register('startDate')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                {...register('endDate')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="allocationPercentage">
              Allocation Percentage ({watch('allocationPercentage')}%)
            </Label>
            <Input
              id="allocationPercentage"
              type="number"
              min="0"
              max="100"
              {...register('allocationPercentage', { valueAsNumber: true })}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Assigning...' : 'Assign'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

