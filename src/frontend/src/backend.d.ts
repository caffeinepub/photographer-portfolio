import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Message {
    id: string;
    name: string;
    read: boolean;
    submittedAt: bigint;
    email: string;
    message: string;
}
export interface About {
    bio: string;
    photographerName: string;
}
export interface UserProfile {
    name: string;
}
export interface Photo {
    id: string;
    title: string;
    featured: boolean;
    blob: ExternalBlob;
    description: string;
    category: string;
    uploadedAt: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCategory(category: string): Promise<void>;
    addPhoto(id: string, title: string, description: string, category: string, blob: ExternalBlob, featured: boolean): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimAdminIfFirst(): Promise<void>;
    deleteCategory(category: string): Promise<void>;
    deletePhoto(id: string): Promise<void>;
    getAbout(): Promise<About>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFeatured(): Promise<Array<Photo>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listCategories(): Promise<Array<string>>;
    listMessages(): Promise<Array<Message>>;
    listPhotos(): Promise<Array<Photo>>;
    listPhotosByCategory(category: string): Promise<Array<Photo>>;
    markMessageRead(id: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitMessage(id: string, name: string, email: string, message: string): Promise<void>;
    updateAbout(bio: string, photographerName: string): Promise<void>;
    updatePhoto(id: string, title: string, description: string, category: string, featured: boolean): Promise<void>;
}
