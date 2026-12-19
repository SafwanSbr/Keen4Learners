import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile, User, UserCredential } from "firebase/auth";
import React, { useEffect, useState, useContext } from "react";
import { firebaseConfigError } from "../firebase";

// Type definition for AuthContext
type AuthContextType = {
    currentUser: User | null;
    signup: (email: string, password: string, username: string) => Promise<void>;
    login: (email: string, password: string) => Promise<UserCredential>;
    logout: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

// A custom Hook
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
};

type Props = { children: React.ReactNode };

export const AuthProvider = ({ children }: Props) => {
    if (firebaseConfigError) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-6" role="alert">
                <div className="max-w-xl rounded-lg border border-error bg-error-light p-6 text-center">
                    <h1 className="text-xl font-semibold text-error mb-2">Firebase configuration required</h1>
                    <p className="text-text-secondary mb-3">{firebaseConfigError}</p>
                    <p className="text-text-secondary">
                        Create a <code>.env</code> file from <code>.env.example</code>, then restart the development server.
                    </p>
                </div>
            </div>
        );
    }

    return <FirebaseAuthProvider>{children}</FirebaseAuthProvider>;
};

const FirebaseAuthProvider = ({ children }: Props) => {
    const [loading, setLoading] = useState<boolean>(true);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        const auth = getAuth();
        const unsubscribe = onAuthStateChanged(auth, (user) => { // When user signs up, Firebase auto-signs in the user and this function is triggered.
            setCurrentUser(user);
            setLoading(false);
        });

        return unsubscribe; // Cleanup subscription on unmount
    }, []);

    // Signup 
    const signup = async (email: string, password: string, username: string): Promise<void> => {
        const auth = getAuth();
        try {
            await createUserWithEmailAndPassword(auth, email, password); // Create Account
            const user = auth.currentUser; // Get user
            if (user) {
                // Update Profile
                await updateProfile(user, { displayName: username });
                setCurrentUser({ ...user }); // Set updated user
            } else {
                throw new Error("Failed to get the current user after signup.");
            }
        } catch (error) {
            console.error("Error during signup:", error); // Log error to console
            throw error; // Rethrow error so that the calling function knows something went wrong
        }
    };

    // Login Function
    const login = async (email: string, password: string): Promise<UserCredential> => {
        const auth = getAuth();
        return signInWithEmailAndPassword(auth, email, password);
    };

    // Logout
    const logout = () => {
        const auth = getAuth();
        return signOut(auth);
    };

    const value: AuthContextType = {
        currentUser, signup, login, logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children} {/* Render children only when loading is false */}
        </AuthContext.Provider>
    );
};
