import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Course from './Course';
import { useLoadUserQuery, useUpdateUserMutation } from '@/features/api/authApi';
import { toast } from 'sonner';

const Profile = () => {
  const [name, setName] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [open, setOpen] = useState(false); // Control dialog open state

  const { data, isLoading, refetch } = useLoadUserQuery();
  const [updateUser, { isLoading: updateUserIsLoading, isSuccess, isError, error, data: updateUserData }] =
    useUpdateUserMutation();

  // Handle success/error and close dialog
  useEffect(() => {
    if (isSuccess) {
      toast.success(updateUserData?.message || 'Profile updated successfully!');
      setOpen(false); 
      setName('');
      setProfilePhoto('');
    }

    if (isError) {
      toast.error(error?.data?.message || 'Failed to update profile');
    }
  }, [isSuccess, isError, error, updateUserData, refetch]);


  useEffect(() => {
    refetch()
  }, []);

  // File change handler
  const onChangeHandler = (e) => {
    const file = e.target.files?.[0];
    if (file) setProfilePhoto(file);
  };

  // Submit handler
  const updateUserHandler = async () => {
    if (!name.trim() && !profilePhoto) {
      toast.error('Please provide a name or photo to update');
      return;
    }

    const formData = new FormData();
    if (name.trim()) formData.append('name', name.trim());
    if (profilePhoto) formData.append('profilePhoto', profilePhoto);

    await updateUser(formData);
  };

  // Pre-fill name when dialog opens
  const handleOpenChange = (isOpen) => {
    setOpen(isOpen);
    if (isOpen && data?.user) {
      setName(data.user.name || '');
    }
    if (!isOpen) {
      setName('');
      setProfilePhoto('');
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  const  user = data && data.user;

  return (
    <div className="max-w-4xl mx-auto px-4 my-10">
      <h1 className="font-bold text-2xl text-center md:text-left">PROFILE</h1>

      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 my-5">
        <div className="flex flex-col items-center">
          <Avatar className="h-24 w-24 md:h-32 md:w-32 mb-4">
            <AvatarImage src={user?.photoURL || 'https://github.com/shadcn.png'} alt={user.name} />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
        </div>

        <div className="flex-1">
          <div className="mb-2">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Name:{' '}
              <span className="font-normal text-gray-700 dark:text-gray-300 ml-2">{user.name}</span>
            </h2>
          </div>

          <div className="mb-2">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Email:{' '}
              <span className="font-normal text-gray-700 dark:text-gray-300 ml-2">{user.email}</span>
            </h2>
          </div>

          <div className="mb-2">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Role:{' '}
              <span className="font-normal text-gray-700 dark:text-gray-300 ml-2">
                {user.role.toUpperCase()}
              </span>
            </h2>
          </div>

          {/* Edit Profile Dialog */}
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button size="sm" className="mt-4">
                Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>
                  Make changes to your profile. Click save when you're done.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="col-span-3"
                  />
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="photo" className="text-right">
                    Photo
                  </Label>
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={onChangeHandler}
                    className="col-span-3"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button onClick={updateUserHandler} disabled={updateUserIsLoading}>
                  {updateUserIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Please Wait...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Enrolled Courses */}
      <div className="mt-12">
        <h1 className="font-medium text-lg mb-5">Courses you're enrolled in</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {user.enrolledCourses.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 col-span-full text-center py-8">
              You haven't enrolled in any course yet.
            </p>
          ) : (
            user.enrolledCourses.map((course) => (
              <Course key={course._id} course={course} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;

// Skeleton remains unchanged
const ProfileSkeleton = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 my-24 animate-pulse">
      <div className="h-8 w-32 bg-gray-300 dark:bg-gray-700 rounded-md mb-8" />
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 my-5">
        <div className="h-32 w-32 rounded-full bg-gray-300 dark:bg-gray-700" />
        <div className="w-full space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-16">Name:</span>
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded-md w-48" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-16">Email:</span>
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded-md w-64" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-16">Role:</span>
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded-md w-32" />
          </div>
          <div className="h-9 w-28 bg-gray-300 dark:bg-gray-700 rounded-md" />
        </div>
      </div>
      <div className="mt-12">
        <div className="h-6 w-64 bg-gray-300 dark:bg-gray-700 rounded-md mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-video bg-gray-300 dark:bg-gray-700 rounded-lg" />
              <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded-md w-full" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-md w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
