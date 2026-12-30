using UnityEngine;

public class Ninput
{
    public static float GetAxisRaw(AxisMapping data)
    {
        if (!Setting.set.um.onPad)
        {
            if (Input.GetKey(data.miKey))
                return -1f;
            if (Input.GetKey(data.plKey))
                return 1f;
        }
        else if (Setting.set.um.onPad)
        {
            if (Input.GetAxisRaw(data.padAxis) == 1f)
                return 1f * data.invert;
            if (Input.GetAxisRaw(data.padAxis) == -1f)
                return -1f * data.invert;
        }

        return 0f;
    }

    public static bool GetButtonDown(KeyMapping data)
    {
        if (!Setting.set.um.onPad)
            return Input.GetKeyDown(data.key);
        else if (Setting.set.um.onPad)
            return Input.GetKeyDown(data.bt);

        return false;
    }

    public static bool GetPauseDown(KeyMapping data)
    {
        return (Input.GetKeyDown(data.key) || Input.GetKeyDown(data.bt));
    }

    public static bool GetButtonUp(KeyMapping data)
    {
        if (!Setting.set.um.onPad)
            return Input.GetKeyUp(data.key);
        else if (Setting.set.um.onPad)
            return Input.GetKeyUp(data.bt);

        return false;
    }
}
