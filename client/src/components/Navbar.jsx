import { Menu, School } from 'lucide-react'
import React, { useEffect } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import DarkMode from '@/DarkMode';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Separator } from '@radix-ui/react-dropdown-menu';
import { Link, useNavigate } from 'react-router-dom';
import { useLogoutUserMutation } from '@/features/api/authApi';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';

const Navbar = () => {
    // const user = true;
    const {user} = useSelector(store => store.auth);
    const [logoutUser, {data, isSuccess}] = useLogoutUserMutation();
    const navigate = useNavigate();

    const logoutHandler = async () => {
      await logoutUser();
    }

    useEffect(() => {
      if(isSuccess){
         toast.success(data.message || "User Logged Out.")
         navigate("/login");
      }
    }, [isSuccess])

  return (
    <div className='h-16 dark:bg-[#020817] bg-white border-b dark:border-b-gray-800 border-b-gray-200 fixed top-0 left-0 right-0 duration-300 z-10'>
        
        {/* Desktop */}
        <div className='max-w-7xl mx-auto hidden md:flex justify-between items-center gap-10 h-full'>
            <div className='flex items-center gap-2'>
             <School size={30} />
            <Link to ='/'>
              <h1 className='hidden md:block font-extrabold text-2xl'>E-Learning</h1>
            </Link> 
            </div>

            {/* user icons and dark mode icon */}
            <div className='flex items-center gap-8'>
                {
                user? (
                    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar>
           <AvatarImage src={user.photoURL || "https://github.com/shadcn.png"} alt='@shadcn' />
           <AvatarFallback>CN</AvatarFallback>
         </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuLabel className='font-bold'>My Account</DropdownMenuLabel>
        <DropdownMenuGroup>

          <DropdownMenuItem>
            <Link to='my-learning'>
             My Learning
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem>
           <Link to='profile'>
             Edit Profile
           </Link>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={logoutHandler}>
            Log out
          </DropdownMenuItem>

        </DropdownMenuGroup>

        {user?.role === "instructor" && (
          <>
         <DropdownMenuSeparator />
         <DropdownMenuItem><Link to='/admin/dashboard'>Dashboard</Link></DropdownMenuItem>
          </>
          )}
      </DropdownMenuContent>
    </DropdownMenu>
                ) : (
                   <div className='flex items-center gap-2'>
                    <Button variant='outline' onClick={() => navigate("/login")}>Login</Button>
                    <Button onClick={() => navigate("/login")}>Signup</Button>
                   </div> 
                )
                }

                <DarkMode />
            </div>
        </div>

        {/* Mobile */}
        <div className='flex md:hidden items-center justify-between px-4 h-full'>
            <h1 className='font-extrabold text-2xl'>E-Learning</h1>
            <MobileNavbar user={user} />
        </div>
    </div>
  )
}

export default Navbar


const MobileNavbar = ({user}) => {
  const navigate = useNavigate()
  const role = 'instructor'

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size='icon' className='rounded-full hover:bg-gray-200' variant="outline">
          <Menu />
        </Button>
      </SheetTrigger>

      <SheetContent className='flex flex-col'>
        <SheetHeader className='flex flex-row items-center justify-between px-6 pt-8 pb-6'>
          <SheetTitle className="text-2xl font-bold"><Link to = '/'>E-Learning</Link></SheetTitle>
          <DarkMode />
        </SheetHeader>

        <SheetDescription className="sr-only">
          Mobile navigation menu for the E-Learning platform
        </SheetDescription>

        <Separator className='mx-6' />

        {/* All menu items + Dashboard button in one clean column */}
        <nav className='flex flex-col px-6 pt-8 pb-10 space-y-7 text-lg'>
          <Link to='/my-learning' className="font-medium">My Learning</Link>
          <Link to='/profile' className="font-medium">Edit Profile</Link>
          <p className="font-medium text-red-600">Log out</p>

          {/* Dashboard button – now just below Log out */}
          {user?.role === 'instructor' && (
            <SheetClose asChild>
              <Button type='submit' onClick={() => navigate("/admin/dashboard")} className="w-full h-12 text-base font-semibold mt-4">
                Dashboard
              </Button>
            </SheetClose>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

