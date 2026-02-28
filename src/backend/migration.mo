import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import Text "mo:core/Text";

module {
  type OldPhoto = {
    id : Text;
    title : Text;
    description : Text;
    category : Text;
    blob : Storage.ExternalBlob;
    uploadedAt : Int;
    featured : Bool;
  };

  type OldMessage = {
    id : Text;
    name : Text;
    email : Text;
    message : Text;
    submittedAt : Int;
    read : Bool;
  };

  type OldAbout = {
    bio : Text;
    photographerName : Text;
  };

  type OldUserProfile = {
    name : Text;
  };

  type OldActor = {
    photos : Map.Map<Text, OldPhoto>;
    categories : Map.Map<Text, Bool>;
    messages : Map.Map<Text, OldMessage>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
    about : OldAbout;
  };

  type NewPhoto = {
    id : Text;
    title : Text;
    description : Text;
    category : Text;
    blob : Storage.ExternalBlob;
    uploadedAt : Int;
    featured : Bool;
  };

  type NewMessage = {
    id : Text;
    name : Text;
    email : Text;
    message : Text;
    submittedAt : Int;
    read : Bool;
  };

  type NewAbout = {
    bio : Text;
    photographerName : Text;
    email : Text;
    phone : Text;
    instagram : Text;
    facebook : Text;
    twitter : Text;
    linkedin : Text;
  };

  type NewUserProfile = {
    name : Text;
    biography : Text;
    interests : [Text];
    portfolio : [NewPhoto];
  };

  type NewActor = {
    photos : Map.Map<Text, NewPhoto>;
    categories : Map.Map<Text, Bool>;
    messages : Map.Map<Text, NewMessage>;
    userProfiles : Map.Map<Principal, NewUserProfile>;
    about : NewAbout;
  };

  public func run(old : OldActor) : NewActor {
    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_principal, oldProfile) {
        {
          name = oldProfile.name;
          biography = "";
          interests = [];
          portfolio = [];
        };
      }
    );

    let newAbout = {
      old.about with
      email = "aleemabashir@example.com";
      phone = "+1234567890";
      instagram = "aleemabashir_photo";
      facebook = "aleemabashir_fb";
      twitter = "aleemabashir_tw";
      linkedin = "aleemabashir_li";
    };

    {
      photos = old.photos;
      categories = old.categories;
      messages = old.messages;
      userProfiles = newUserProfiles;
      about = newAbout;
    };
  };
};
