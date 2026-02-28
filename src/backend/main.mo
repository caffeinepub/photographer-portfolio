import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  module Photo {
    public func compareByTimestamp(photo1 : Photo, photo2 : Photo) : Order.Order {
      Int.compare(photo2.uploadedAt, photo1.uploadedAt);
    };
  };

  type Photo = {
    id : Text;
    title : Text;
    description : Text;
    category : Text;
    blob : Storage.ExternalBlob;
    uploadedAt : Int;
    featured : Bool;
  };

  type Message = {
    id : Text;
    name : Text;
    email : Text;
    message : Text;
    submittedAt : Int;
    read : Bool;
  };

  type About = {
    bio : Text;
    photographerName : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  let photos = Map.empty<Text, Photo>();
  let categories = Map.empty<Text, Bool>();
  let messages = Map.empty<Text, Message>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var about : About = {
    bio = "Photographer and stoic philosopher specializing in landscape photography.";
    photographerName = "Aleema Bashir";
  };

  // Track if admin has been assigned (since we can't access AccessControl internals)
  stable var adminAssigned : Bool = false;

  // Helper Functions
  func assertAdmin(caller : Principal) {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
  };

  // Claim admin if first - SECURITY CRITICAL
  // This function must bypass normal authorization to bootstrap the first admin
  // It maintains its own adminAssigned flag since AccessControl state is opaque
  public shared ({ caller }) func claimAdminIfFirst() : async () {
    // Reject anonymous callers
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous principals cannot claim admin");
    };

    // Check if caller already has a role
    let currentRole = AccessControl.getUserRole(accessControlState, caller);
    
    // If caller already registered, do nothing
    switch (currentRole) {
      case (#admin) { return }; // Already admin
      case (#user) { return };  // Already user
      case (#guest) {
        // Guest means not registered, proceed with assignment
        if (not adminAssigned) {
          // First caller becomes admin
          // WARNING: This directly manipulates accessControlState which breaks encapsulation
          // This is a necessary security exception for bootstrapping
          accessControlState.userRoles.add(caller, #admin);
          adminAssigned := true;
        } else {
          // Subsequent callers become regular users
          accessControlState.userRoles.add(caller, #user);
        };
      };
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Photo Management
  public shared ({ caller }) func addPhoto(
    id : Text,
    title : Text,
    description : Text,
    category : Text,
    blob : Storage.ExternalBlob,
    featured : Bool,
  ) : async () {
    assertAdmin(caller);

    let photo : Photo = {
      id;
      title;
      description;
      category;
      blob;
      uploadedAt = Time.now();
      featured;
    };
    photos.add(id, photo);
  };

  public shared ({ caller }) func deletePhoto(id : Text) : async () {
    assertAdmin(caller);
    photos.remove(id);
  };

  public shared ({ caller }) func updatePhoto(
    id : Text,
    title : Text,
    description : Text,
    category : Text,
    featured : Bool,
  ) : async () {
    assertAdmin(caller);

    switch (photos.get(id)) {
      case (null) { Runtime.trap("Photo does not exist") };
      case (?existing) {
        let updated : Photo = {
          id = existing.id;
          title;
          description;
          category;
          blob = existing.blob;
          uploadedAt = existing.uploadedAt;
          featured;
        };
        photos.add(id, updated);
      };
    };
  };

  public query func listPhotos() : async [Photo] {
    photos.values().toArray();
  };

  public query func listPhotosByCategory(category : Text) : async [Photo] {
    photos.values().toArray().filter(func(p : Photo) : Bool { p.category == category });
  };

  public query func getFeatured() : async [Photo] {
    photos.values().toArray().filter(func(p : Photo) : Bool { p.featured });
  };

  // Category Management
  public shared ({ caller }) func addCategory(category : Text) : async () {
    assertAdmin(caller);
    categories.add(category, true);
  };

  public shared ({ caller }) func deleteCategory(category : Text) : async () {
    assertAdmin(caller);
    categories.remove(category);
  };

  public query func listCategories() : async [Text] {
    categories.keys().toArray();
  };

  // Contact Messages
  public shared func submitMessage(id : Text, name : Text, email : Text, message : Text) : async () {
    // Public function - no authorization required
    let msg : Message = {
      id;
      name;
      email;
      message;
      submittedAt = Time.now();
      read = false;
    };
    messages.add(id, msg);
  };

  public query ({ caller }) func listMessages() : async [Message] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    messages.values().toArray();
  };

  public shared ({ caller }) func markMessageRead(id : Text) : async () {
    assertAdmin(caller);

    switch (messages.get(id)) {
      case (null) { Runtime.trap("Message does not exist") };
      case (?existing) {
        let updated : Message = {
          id = existing.id;
          name = existing.name;
          email = existing.email;
          message = existing.message;
          submittedAt = existing.submittedAt;
          read = true;
        };
        messages.add(id, updated);
      };
    };
  };

  // About Content
  public shared ({ caller }) func updateAbout(bio : Text, photographerName : Text) : async () {
    assertAdmin(caller);
    about := {
      bio;
      photographerName;
    };
  };

  public query func getAbout() : async About {
    about;
  };
};
