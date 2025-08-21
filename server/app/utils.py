from bcrypt import hashpw, gensalt, checkpw

def hash_string(input_string: str):
    return hashpw(input_string.encode('utf-8'), gensalt()).decode('utf-8')

def verify_string(input_string: str, hashed_string: str):
    return checkpw(input_string.encode('utf-8'), hashed_string.encode('utf-8'))