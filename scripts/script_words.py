"""How a script line is split into words. build_script.py and timing.py must agree on this."""
import re

def tokens(text):
    """Words with their punctuation. A lone mark, such as a dash, stays with the word before it."""
    out = []
    for t in re.sub(r'<[^>]*>|\[laughter\]', ' ', text).split():
        if bare(t) or not out:
            out.append(t)
        else:
            out[-1] += ' ' + t
    return [t for t in out if bare(t)]

def bare(token):
    return re.sub(r'^[^\w]+|[^\w\u0980-\u09ff]+$', '', token)

def words(text):
    return [bare(t) for t in tokens(text)]
