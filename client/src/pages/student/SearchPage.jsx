

import React, { useState } from 'react'
import Filter from './Filter'
import SearchResult from './SearchResult';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetSearchCoursesQuery } from '@/features/api/courseApi';
import { Button } from '@/components/ui/button';

const SearchPage = () => {

    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");

    const [selectedCategories, setSelectedCategories] = useState([]);
    const [sortByPrice, setSortByPrice] = useState("");

    const {data, isLoading} = useGetSearchCoursesQuery({
        searchQuery: query,
        categories: selectedCategories,
        sortByPrice
    })

    const isEmpty = !isLoading && data?.courses.length === 0;

    const handleFilterChange = (categories, price) => {
        setSelectedCategories(categories);
        setSortByPrice(price)
    }

  return (
    <div className='max-w-7xl mx-auto p-4 md:p-8'>
       
        <div className='my-6'>
            <h1 className='font-bold text-xl md:text-2xl'>results for "{query}"</h1>
            <p>Showing results for {""}
                <span className='text-blue-800 font-bold italic'>
                    {query}
                </span>
            </p>
        </div>
        <div className='flex flex-col md:flex-row gap-10'>
            <Filter handleFilterChange={handleFilterChange} />

            <div className='flex-1 '>
               {
                isLoading ? (
                    Array.from({length:3}).map((_, idx) => (
                        <CourseSkeleton key={idx} />
                    ))
                ) : isEmpty ? (
                    <CourseNotFound />
                ) : (
                    data?.courses?.map((course)=> (
                        <SearchResult key={course._id} course={course}/>
                    ))
                )
               }
            </div>
        </div>

    </div>
  )
}

export default SearchPage;

// Your exact skeleton → pure Tailwind
const CourseSkeleton = () => {
    return (
        <div className='flex-1 flex flex-col md:flex-row justify-between border-b pb-6 mb-6'>
            <div className='h-32 w-full md:w-64 bg-gray-200 animate-pulse rounded-lg'></div>

            <div className='flex flex-col gap-2 flex-1 px-4'>
                <div className='h-6 w-3/4 bg-gray-200 animate-pulse rounded'></div>
                <div className='h-4 w-1/2 bg-gray-200 animate-pulse rounded'></div>
                <div>
                    <div className='h-4 w-1/3 bg-gray-200 animate-pulse rounded'></div>
                </div>
                <div className='h-6 w-20 mt-2 bg-gray-300 animate-pulse rounded'></div>
            </div>

            <div className='flex flex-col items-end justify-between mt-4'></div>
        </div>
    )
}

// Your exact not-found → pure Tailwind (only AlertCircle + Button replaced)
const CourseNotFound = () => {
    return(
       <div className='flex flex-col items-center justify-center min-h-screen'>
        {/* Replaced AlertCircle */}
        <svg className='text-red-500 h-16 w-16 mb-4' fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-2.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>

        <h1 className='font-bold text-2xl md:text-4xl text-gray-800'>
            Course not Found
        </h1>
        <p className='text-lg text-gray-600 dark:text-gray-400'>
            Sorry, we couldn't find the course you're looking for.
        </p>
        
        {/* Replaced Button */}
        <Link to='/' className='mt-6'>
          <Button variant='link'>
            Browse All Courses
          </Button>
        </Link>
       </div>
    )
}