import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateCourseMutation } from '@/features/api/courseApi';
import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const AddCourse = () => {

  const [courseTitle, setCourseTitle] = useState("");
  const [category, setCategory] = useState("");

  const [createCourse, {data, error, isSuccess, isLoading}] = useCreateCourseMutation();

  const navigate = useNavigate();


   const getSelectedCategory = (value) => {
    setCategory(value);
  }

  const createCourseHandler = async () => {
    await createCourse({courseTitle, category})
  };

  useEffect(() => {
      if(isSuccess){
        toast.success(data.message || "Course created.")
        navigate("/admin/course")
      }
  }, [isSuccess, error])

 

  return (
    <div className='flex-1 mx-10'>
      <div className='mb-4'>
        <h1 className='font-bold text-xl'>Lets add course. add some basic course details for you new course</h1>
        <p className='text-sm'>Lorem ipsum dolor sit amet consectetur adipisicing elit. Ullam, cum.</p>
      </div>

      <div  className='space-y-4'>
        <div>
            <Label>Title</Label>
            <Input 
            type='text'  
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
            placeholder='Your Course Name'
            />
        </div>

        <div>
            <Label>Category</Label>
            <Select onValueChange={getSelectedCategory} >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                <SelectLabel>Category</SelectLabel>
                    <SelectItem value="web-development">Web Development</SelectItem>
                    <SelectItem value="frontend-development">Frontend Development</SelectItem>
                    <SelectItem value="react">React.js</SelectItem>
                    <SelectItem value="nextjs">Next.js</SelectItem>
                    <SelectItem value="vue">Vue.js</SelectItem>
                    <SelectItem value="angular">Angular</SelectItem>
        
                    <SelectItem value="backend-development">Backend Development</SelectItem>
                    <SelectItem value="nodejs">Node.js</SelectItem>
                    <SelectItem value="express">Express.js</SelectItem>
                    <SelectItem value="python">Python (Django / FastAPI / Flask)</SelectItem>
                    <SelectItem value="java">Java (Spring Boot)</SelectItem>
                    <SelectItem value="go">Go / Golang</SelectItem>
                    <SelectItem value="php">PHP (Laravel)</SelectItem>
        
                    <SelectItem value="fullstack">Full-Stack Development</SelectItem>
                    <SelectItem value="javascript">JavaScript / TypeScript</SelectItem>
                    <SelectItem value="mobile-development">Mobile Development</SelectItem>
                    <SelectItem value="react-native">React Native</SelectItem>
                    <SelectItem value="flutter">Flutter</SelectItem>
                    <SelectItem value="mongodb">MongoDB</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
        </div>
        <div className='flex items-center gap-2'>
          <Button variant='outline' onClick={() => navigate('/admin/course')} className='cursor-pointer'>Back</Button>
          <Button 
            disabled={isLoading} 
            className='cursor-pointer' 
            onClick={createCourseHandler}>
            {
              isLoading ? (
                <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin'/>
                Please Wait...
                </>
              ) : "Create"
            }
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AddCourse;
