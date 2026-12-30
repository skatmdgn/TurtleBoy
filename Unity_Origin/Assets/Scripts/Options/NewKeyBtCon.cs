using UnityEngine;
using UnityEngine.UI;

public class NewKeyBtCon : PadBtList
{
    private Font ogFont;
    private Font userFont;
    private Text txt;
    public Button[] allBt;
    public Toggle[] allTg;
    public OpSoundManager sm;

    private Color gray = new Color(124/255f, 124/255f, 124/255f);
    private Color white = new Color(252/255f, 252/255f, 252/255f);

    private void Start()
    {
        ogFont = Resources.Load<Font>("Fonts/BarcadeBrawlRegular-plYD");

        txt = transform.GetChild(0).GetComponent<Text>();
        DefaultTxt();
        CngTxt();

        Setting.set.DefaultBt += DefaultTxt;
        Setting.set.CngTxt += CngTxt;

        enabled = false;
    }

    private void OnGUI()
    {
        if (enabled)
        {
            if (!Setting.set.um.onPad)
            {
                if (Event.current.isKey)
                    SetKeyCode(Event.current.keyCode);
                else if (Event.current.isMouse)
                    SetKeyCode((KeyCode)((int)KeyCode.Mouse0 + Event.current.button));
            }
            else if (Setting.set.um.onPad)
            {
                foreach (KeyCode key in JoystickButton)
                {
                    if (Input.GetKey(key))
                    {
                        enabled = false;

                        if (Setting.set.AlreadyButton(key))
                            Setting.set.OverlapButton(key, Setting.set.key[Setting.set.GetKeyIndexName(name)].bt);

                        Setting.set.key[Setting.set.GetKeyIndexName(name)].bt = key;
                        Setting.set.SaveKeySetting();

                        SetTxt();
                        SetButton(true, white);
                        sm.PlayClk();
                        break;
                    }
                }
            }
        }
    }

    private void SetKeyCode(KeyCode key)
    {
        enabled = false;

        if (Setting.set.AlreadyKey(key))
            Setting.set.OverlapKey(key, Setting.set.key[Setting.set.GetKeyIndexName(name)].key);

        Setting.set.key[Setting.set.GetKeyIndexName(name)].key = key;
        Setting.set.SaveAxisSetting();
        Setting.set.SaveKeySetting();

        SetTxt();
        SetButton(true, white);
        sm.PlayClk();
    } 

    private void SetButton(bool b, Color col)
    {
        allBt[0].interactable = b;
        int i;
        for (i = 1; i < allBt.Length; ++i)
        {
            allBt[i].interactable = b;
            allBt[i].transform.GetChild(0).GetComponent<Text>().color = col;
        }
        for (i = 0; i < allTg.Length; ++i)
        {
            allTg[i].interactable = b;
            allTg[i].transform.GetChild(1).GetComponent<Text>().color = col;
        }
    }

    public void CngKey()
    {
        SetButton(false, gray);

        if (Setting.set.um.lang != "en")
            txt.font = userFont;

        txt.text = Setting.set.FindTxt("press");
        enabled = true;
    }

    private void DefaultTxt()
    {
        if (!Setting.set.um.onPad)
        {
            txt.text = Setting.set.key[Setting.set.GetKeyIndexName(name)].key.ToString();
            return;
        }

        txt.text = Setting.set.key[Setting.set.GetKeyIndexName(name)].bt.ToString();
    }

    private void CngTxt()
    {
        if (Setting.set.um.lang != "en")
            userFont = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
    }

    private void SetTxt()
    {
        if (Setting.set.um.lang != "en")
            txt.font = ogFont;

        DefaultTxt();

        if (!Setting.set.um.onPad)
        {
            allBt[1].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[1].name)].miKey.ToString();
            allBt[2].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[2].name)].plKey.ToString();
            allBt[3].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[3].name)].miKey.ToString();
            allBt[4].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[4].name)].plKey.ToString();
            allBt[5].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[5].name)].key.ToString();
            allBt[6].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[6].name)].key.ToString();
            return;
        }

        allBt[5].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[5].name)].bt.ToString();
        allBt[6].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[6].name)].bt.ToString();
    }

    public void PlayCursor()
    {
        if (allBt[0].interactable)
            sm.PlayCursor();
    }
}
