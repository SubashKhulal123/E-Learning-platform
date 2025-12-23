import { AppWindowIcon, CodeIcon, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useEffect, useState } from "react"
import { useLoginUserMutation, useRegisterUserMutation } from "@/features/api/authApi"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

const Login = () => {
    const [signupInput, setSignupInput] = useState({
      name:"",
      email:"", 
      password:""
    });
    const [loginInput, setLoginInput] = useState({
      email:"", 
      password:""
    });


    const [registerUser, 
      {
        data:registerData, 
        error:registerError, 
        isLoading: registerIsLoading, 
        isSuccess: registerIsSuccess
      },
    ] = useRegisterUserMutation();

    const [loginUser, 
      {
        data: loginData,
        error: loginError, 
        isLoading: loginIsLoading, 
        isSuccess: loginIsSuccess
      },
    ] = useLoginUserMutation();


     const navigate = useNavigate()


    const changeInputHandler = (e, type) => {
        const{name, value} = e.target;
        if(type === "signup") {
            setSignupInput({...signupInput, [name]:value});
        } else {
            setLoginInput({...loginInput, [name]:value})
        }
    };

    const handleRegistration = async (type) => {
        const inputData = type === 'signup' ? signupInput : loginInput;
        const action = type === "signup" ? registerUser : loginUser;
        await action(inputData);
    }


    useEffect(() => {
    // Success cases
    if (registerIsSuccess && registerData) {
        toast.success(registerData.message || "Signup successful.");
    }

    if (loginIsSuccess && loginData) {
        toast.success(loginData.message || "Login successful.");
        navigate("/");
    }

    // Error cases
    if (registerError) {
        const errorMsg = registerError?.data?.message 
            || registerError?.error 
            || registerError?.message 
            || "Signup failed";
        toast.error(errorMsg);
    }

    if (loginError) {
        const errorMsg = loginError?.data?.message 
            || loginError?.error 
            || loginError?.message 
            || "Login failed";
        toast.error(errorMsg);
    }

}, [
    registerIsSuccess, registerData,
    loginIsSuccess, loginData,
    registerError, loginError,
    registerIsLoading, loginIsLoading
]);

  return (
    <div className="flex w-full items-center justify-center mt-20">
      <Tabs defaultValue="signup" className="w-[400px]">
        <TabsList className="grid w-full grid-cols-2 gap-4">
          <TabsTrigger value="signup" className='cursor-pointer'>Signup</TabsTrigger>
          <TabsTrigger value="login"  className='cursor-pointer'>Login</TabsTrigger>
        </TabsList>
        <TabsContent value="signup">
          <Card>
            <CardHeader>
              <CardTitle>Signup</CardTitle>
              <CardDescription>
                Create a new account and click signup when you're done.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6">
              <div className="grid gap-3">
                <Label htmlFor="tabs-demo-name">Name</Label>
                <Input 
                type="text" 
                name="name"
                value={signupInput.name}
                onChange={(e) => changeInputHandler(e, 'signup')} 
                placeholder="Eg.subash" 
                required
                />
              </div>

              <div className="grid gap-3">
                <Label htmlFor="tabs-demo-username">Email</Label>
                <Input 
                type="email"
                name="email"
                value={signupInput.email} 
                onChange={(e) => changeInputHandler(e, 'signup')} 
                placeholder="Eg.khulal@gmail.com" 
                required
                />
              </div>

              <div className="grid gap-3">
                <Label htmlFor="tabs-demo-username">Password</Label>
                <Input 
                type="password"
                name="password"
                value={signupInput.password}  
                onChange={(e) => changeInputHandler(e, 'signup')} 
                placeholder="Eg.min 6 Characters" 
                required
                />
              </div>
            </CardContent>

            <CardFooter>
              <Button disabled={registerIsLoading} onClick={() => handleRegistration('signup')} className='cursor-pointer'>
                {registerIsLoading ? (
                  <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please Wait
                  </>
                ) : "Signup"
              }
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle>Login</CardTitle>
              <CardDescription>
                Login your password here. After signup, you&apos;ll be logged
                in.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">

              <div className="grid gap-3">
                <Label htmlFor="tabs-demo-current">Email</Label>
                <Input 
                type="email"
                name="email"
                value={loginInput.email}
                onChange={(e) => changeInputHandler(e, 'login')}  
                placeholder="Eg.khulal@gmail.com" 
                required
                />
              </div>

              <div className="grid gap-3">
                <Label htmlFor="tabs-demo-new">password</Label>
                 <Input 
                 type="password" 
                 name="password"
                 value={loginInput.password}
                 onChange={(e) => changeInputHandler(e, 'login')}   
                 placeholder="Eg.min 6 Characters" 
                 required
                 />
              </div>

            </CardContent>
            <CardFooter>
              <Button disabled={loginIsLoading} onClick={() => handleRegistration('login')} className='cursor-pointer'>
                {loginIsLoading ? (
                  <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please Wait
                  </>
                ) : "Login"
              }
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}


export default Login;
